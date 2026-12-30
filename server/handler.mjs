import { readFile } from "node:fs/promises";
import path from "node:path";
import { createHash, randomBytes } from "node:crypto";
import {
  S3Client,
  GetObjectCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import {
  configured,
  pool,
  accountFor,
  limited,
  transact,
} from "./database.mjs";
import { authRequest, session } from "./auth.mjs";
import { LegacyProfile } from "./legacy-profile.mjs";
import { purge } from "../legacy/beta.mjs";
const root = path.resolve("content/legacy-assets");
const supports = process.env.SUPPORTS_S3_ENDPOINT
  ? new S3Client({
      endpoint: process.env.SUPPORTS_S3_ENDPOINT,
      region: process.env.SUPPORTS_S3_REGION,
      forcePathStyle: true,
      credentials: {
        accessKeyId: process.env.SUPPORTS_S3_ACCESS_KEY_ID,
        secretAccessKey: process.env.SUPPORTS_S3_SECRET_ACCESS_KEY,
      },
      requestChecksumCalculation: "WHEN_REQUIRED",
      responseChecksumValidation: "WHEN_REQUIRED",
    })
  : null;
async function supportBytes(key) {
  if (supports) {
    const object = await supports.send(
      new GetObjectCommand({
        Bucket: process.env.SUPPORTS_S3_BUCKET,
        Key: key,
      }),
    );
    return Buffer.from(await object.Body.transformToByteArray());
  }
  return readFile(path.join(root, key));
}
const contentCache = new Map();
const json = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const fail = (s, t) => json({ error: t }, s);
const internal = async (name) => {
  if (!contentCache.has(name))
    contentCache.set(
      name,
      JSON.parse(
        (await supportBytes("private/" + name + ".json")).toString("utf8"),
      ),
    );
  return contentCache.get(name);
};
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".pdf": "application/pdf",
  ".vtt": "text/vtt; charset=utf-8",
  ".woff2": "font/woff2",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".png": "image/png",
};
async function asset(name, method) {
  if (!/^[a-zA-Z0-9_./-]+$/.test(name)) return fail(404, "Ressource inconnue.");
  const p = path.resolve(root, name);
  if (!p.startsWith(root + path.sep)) return fail(404, "Ressource inconnue.");
  try {
    if (supports && name.endsWith(".pdf")) {
      const signed = await getSignedUrl(
        supports,
        new GetObjectCommand({
          Bucket: process.env.SUPPORTS_S3_BUCKET,
          Key: name,
        }),
        { expiresIn: 300 },
      );
      return new Response(null, {
        status: 307,
        headers: {
          Location: signed,
          "Cache-Control": "private, no-store",
          "Referrer-Policy": "no-referrer",
        },
      });
    }
    let data = await supportBytes(name);
    if (name === "index.html") {
      data = Buffer.from(
        data
          .toString()
          .replaceAll('href="/style.css"', 'href="/legacy-assets/style.css"')
          .replaceAll('href="/quiz.css"', 'href="/legacy-assets/quiz.css"')
          .replaceAll('src="/app.js"', 'src="/legacy-assets/app.js"')
          .replace(
            "</head>",
            '<link rel="stylesheet" href="/legacy-assets/redesign.css"></head>',
          ),
      );
    }
    return new Response(method === "HEAD" ? null : data, {
      headers: {
        "Content-Type": types[path.extname(p)] || "application/octet-stream",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return fail(404, "Ressource indisponible.");
  }
}
async function identity(req) {
  const s = await session(req);
  return s ? accountFor(s.user) : null;
}
export async function handle(req) {
  const url = new URL(req.url),
    p = url.pathname.replace(/^\/api(?=\/|$)/, "") || "/",
    post = req.method === "POST";
  if (!["GET", "HEAD", "POST"].includes(req.method))
    return fail(405, "Méthode non autorisée.");
  if (
    post &&
    req.headers.get("origin") !== (process.env.APP_ORIGIN || url.origin)
  )
    return fail(403, "Origine non autorisée.");
  if (post && !req.headers.get("content-type")?.startsWith("application/json"))
    return fail(415, "Format non accepté.");
  if (p === "/health")
    return json({
      service: "CAP CGE",
      database: !!process.env.DATABASE_URL,
      authentication: !!process.env.NEON_AUTH_BASE_URL,
      media: !!process.env.R2_ACCESS_KEY_ID,
      environment: process.env.VERCEL_ENV || "local",
    });
  if (p === "/legal")
    return json({
      publisher: process.env.LEGAL_PUBLISHER_NAME || null,
      email: process.env.LEGAL_CONTACT_EMAIL || null,
      address: process.env.LEGAL_ADDRESS || null,
      registration: process.env.LEGAL_REGISTRATION || null,
    });
  if (!configured())
    return fail(
      503,
      "La connexion sécurisée est en préparation. Aucun compte ne peut être ouvert pour le moment.",
    );
  if (p.startsWith("/auth/")) {
    if (
      ![
        "get-session",
        "email-otp/send-verification-otp",
        "sign-in/email-otp",
        "sign-out",
      ].includes(p.slice(6))
    )
      return fail(404, "Action inconnue.");
    const key = createHash("sha256")
      .update(
        req.headers.get("x-vercel-forwarded-for") ||
          req.headers.get("x-forwarded-for") ||
          "local",
      )
      .digest("hex");
    if (post && !(await limited("auth:" + key, 8, 60)))
      return fail(429, "Patientez une minute avant de réessayer.");
    return authRequest(p.slice(6), req);
  }
  if (p === "/v1/overview") {
    if (req.method !== "GET") return fail(405, "Lecture seule.");
    const token = req.headers
      .get("authorization")
      ?.match(/^Bearer (cap_[A-Za-z0-9_-]{43})$/)?.[1];
    if (!token) return fail(401, "Accès agent requis.");
    const hash = createHash("sha256").update(token).digest("hex");
    const row = (
      await pool.query(
        "SELECT g.id FROM app_agent_credentials g JOIN app_accounts a ON a.id=g.owner_id WHERE g.secret_hash=$1 AND g.active AND g.expires_at>now() AND a.active AND a.role='admin'",
        [hash],
      )
    ).rows[0];
    if (!row) return fail(403, "Accès agent non valide.");
    if (!(await limited("agent:" + row.id, 30, 60)))
      return fail(429, "Limite de lecture atteinte.");
    const counts = (
      await pool.query(
        "SELECT count(*)::int AS accounts,count(*) FILTER(WHERE active)::int AS active FROM app_accounts",
      )
    ).rows[0];
    return json({ courses: 44, counts, scope: "overview:read" });
  }
  const account = await identity(req);
  if (!account) return fail(401, "Connectez-vous pour ouvrir votre espace.");
  if (p === "/me")
    return json({
      id: account.id,
      name: account.display_name,
      role: account.role,
    });
  if (post && !(await limited("write:" + account.id, 90, 60)))
    return fail(429, "Trop de demandes. Patientez une minute.");
  if (p.startsWith("/admin")) {
    if (account.role !== "admin")
      return fail(403, "Accès réservé à l’administration.");
    if (p === "/admin/tasks" && !post)
      return json(
        (
          await pool.query(
            "SELECT id,title,completed,created_at FROM app_business_tasks ORDER BY completed,created_at DESC LIMIT 200",
          )
        ).rows,
      );
    if (p === "/admin/tasks" && post) {
      const b = await req.json();
      if (
        b.id &&
        /^[0-9a-f-]{36}$/.test(b.id) &&
        typeof b.completed === "boolean"
      )
        await pool.query(
          "UPDATE app_business_tasks SET completed=$1 WHERE id=$2",
          [b.completed, b.id],
        );
      else if (
        typeof b.title === "string" &&
        b.title.trim().length > 0 &&
        b.title.trim().length <= 200
      )
        await pool.query("INSERT INTO app_business_tasks(title) VALUES($1)", [
          b.title.trim(),
        ]);
      else return fail(400, "Action non valide.");
      await pool.query(
        "INSERT INTO app_audit(account_id,action) VALUES($1,$2)",
        [account.id, b.id ? "task.update" : "task.create"],
      );
      return json({ ok: true });
    }
    if (p === "/admin/agents" && !post)
      return json(
        (
          await pool.query(
            "SELECT id,name,active,expires_at,created_at FROM app_agent_credentials WHERE owner_id=$1 ORDER BY created_at DESC",
            [account.id],
          )
        ).rows,
      );
    if (p === "/admin/agents" && post) {
      const b = await req.json();
      if (b.id && /^[0-9a-f-]{36}$/.test(b.id)) {
        await pool.query(
          "UPDATE app_agent_credentials SET active=false WHERE id=$1 AND owner_id=$2",
          [b.id, account.id],
        );
        await pool.query(
          "INSERT INTO app_audit(account_id,action,resource) VALUES($1,$2,$3)",
          [account.id, "agent.revoke", b.id],
        );
        return json({ ok: true });
      }
      if (typeof b.name !== "string" || !b.name.trim() || b.name.length > 60)
        return fail(400, "Nom d’agent invalide.");
      const token = "cap_" + randomBytes(32).toString("base64url"),
        hash = createHash("sha256").update(token).digest("hex");
      const created = (
        await pool.query(
          "INSERT INTO app_agent_credentials(name,secret_hash,owner_id) VALUES($1,$2,$3) RETURNING id,expires_at",
          [b.name.trim(), hash, account.id],
        )
      ).rows[0];
      await pool.query(
        "INSERT INTO app_audit(account_id,action,resource) VALUES($1,$2,$3)",
        [account.id, "agent.create", created.id],
      );
      return json({
        token,
        expires_at: created.expires_at,
        scope: "overview:read",
      });
    }
    if (p === "/admin/overview") {
      const counts = (
        await pool.query(
          "SELECT count(*)::int AS accounts,count(*) FILTER(WHERE active)::int AS active FROM app_accounts",
        )
      ).rows[0];
      const audit = (
        await pool.query(
          "SELECT action,resource,created_at FROM app_audit ORDER BY created_at DESC LIMIT 20",
        )
      ).rows;
      return json({
        counts,
        audit,
        business: {
          revenue: null,
          currency: "EUR",
          reason: "Aucun paiement raccordé",
        },
        integrations: {
          github: !!process.env.VERCEL_GIT_REPO_SLUG,
          vercel: !!process.env.VERCEL,
          neon: true,
          media: !!process.env.R2_ACCESS_KEY_ID,
        },
        agents: {
          connected: 0,
          capabilities: ["overview:read"],
          note: "Aucun agent autorisé.",
        },
      });
    }
    if (p === "/admin/accounts" && !post)
      return json(
        (
          await pool.query(
            "SELECT id,display_name,role,active,created_at FROM app_accounts ORDER BY created_at DESC LIMIT 200",
          )
        ).rows,
      );
    if (p === "/admin/accounts" && post) {
      const b = await req.json();
      if (
        !/^[0-9a-f-]{36}$/.test(b.id) ||
        typeof b.active !== "boolean" ||
        b.id === account.id
      )
        return fail(400, "Compte non modifiable.");
      await pool.query(
        "UPDATE app_accounts SET active=$1 WHERE id=$2 AND role<>'admin'",
        [b.active, b.id],
      );
      await pool.query(
        "INSERT INTO app_audit(account_id,action,resource) VALUES($1,$2,$3)",
        [account.id, b.active ? "account.activate" : "account.suspend", b.id],
      );
      return json({ ok: true });
    }
    return fail(404, "Action administrative inconnue.");
  }
  if (p === "/atelier") return asset("index.html", req.method);
  if (p.startsWith("/legacy-assets/")) {
    const name = p.slice(15);
    if (name.startsWith("private/") || name.startsWith("media/"))
      return fail(404, "Ressource inconnue.");
    return asset(name, req.method);
  }
  if (p === "/catalog") return json(await internal("catalog"));
  if (/^\/fiche[123]\.pdf$/.test(p)) return asset(p.slice(1), req.method);
  if (p === "/available") {
    if (!process.env.R2_ACCESS_KEY_ID) return json([]);
    const s3 = new S3Client({
      region: "auto",
      endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
      },
    });
    const files = await s3.send(
      new ListObjectsV2Command({
        Bucket: process.env.R2_BUCKET || "cap-cge-test",
        Prefix: "cap-cge-seance-",
        MaxKeys: 100,
      }),
    );
    const keys = new Set(
      (files.Contents || []).filter((f) => f.Size > 0).map((f) => f.Key),
    );
    return json(
      Array.from({ length: 44 }, (_, i) => i + 1).filter((n) =>
        keys.has(`cap-cge-seance-${String(n).padStart(2, "0")}-mobile.mp4`),
      ),
    );
  }
  if (/^\/media\/seance-([1-9]|[1-3]\d|4[0-4])\.(pdf|fr\.vtt)$/.test(p))
    return asset(p.slice(1), req.method);
  const video = /^\/media\/seance-([1-9]|[1-3]\d|4[0-4])\.mp4$/.exec(p);
  if (video) {
    if (!process.env.R2_ACCESS_KEY_ID)
      return fail(
        503,
        "La vidéo sera disponible après raccordement du stockage privé.",
      );
    const s3 = new S3Client({
      region: "auto",
      endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
      },
    });
    const signed = await getSignedUrl(
      s3,
      new GetObjectCommand({
        Bucket: process.env.R2_BUCKET || "cap-cge-test",
        Key: `cap-cge-seance-${video[1].padStart(2, "0")}-mobile.mp4`,
      }),
      { expiresIn: 7200 },
    );
    return new Response(null, {
      status: 307,
      headers: {
        Location: signed,
        "Cache-Control": "private, no-store",
        "Referrer-Policy": "no-referrer",
      },
    });
  }
  if (
    /^\/(seance-\d+\.jpg|(?:manga|kawaii|comics|equipement|action|ville|pastel|heros|techno|panoplies|gadgets|objets)\.(?:png|webp)|(?:lora|source-sans-3)\.woff2)$/.test(
      p,
    )
  )
    return asset(p.slice(1), req.method);
  if (p === "/offers") return json({ 1: null, 2: null, 3: null });
  if (p === "/buy")
    return fail(
      409,
      "Aucune formation payante n’est encore disponible. Aucun crédit débité.",
    );
  if (p === "/logout") return authRequest("sign-out", req);
  if (["/students", "/invite", "/join"].includes(p))
    return fail(
      410,
      "La connexion utilise maintenant un code reçu par courriel.",
    );
  let b = {};
  if (post) {
    const text = await req.text();
    if (text.length > 4096) return fail(413, "Demande trop longue.");
    try {
      b = JSON.parse(text);
    } catch {
      return fail(400, "Demande illisible.");
    }
  }
  if (p === "/help") {
    if (!/^seance-([1-9]|[1-3]\d|4[0-4])$/.test(b.id))
      return fail(400, "Séance inconnue.");
    const pages = await internal("pages-" + b.id.split("-")[1]),
      words =
        String(b.message)
          .toLowerCase()
          .match(/[a-zà-ÿ]{4,}/g) || [];
    return json(
      pages
        .map((s, i) => ({
          page: i + 1,
          text: s.slice(0, 460),
          score: words.filter((w) => s.toLowerCase().includes(w)).length,
        }))
        .filter((x) => x.score)
        .sort((a, b) => b.score - a.score)
        .slice(0, 2),
    );
  }
  if (
    ![
      "/state",
      "/mode",
      "/progress",
      "/answer",
      "/hint",
      "/ranking",
      "/participation",
      "/beta",
    ].includes(p)
  )
    return fail(404, "Ressource inconnue.");
  if (p !== "/state" && !post) return fail(405, "Action invalide.");
  let q;
  if (["/answer", "/hint"].includes(p)) {
    const m = /^V(\d\d)-[PS]\d\d-(?:Q)?\d{1,2}$/.exec(b.id);
    if (!m || +m[1] < 1 || +m[1] > 44) return fail(400, "Question inconnue.");
    q = (await internal("answers-" + Number(m[1])))[b.id];
    if (!q) return fail(404, "Question inconnue.");
  }
  return transact(account, async (kv) => {
    purge(kv, Date.now());
    const expected = req.headers.get("x-cap-account");
    const r = await new LegacyProfile(kv).fetch(
      new Request("https://internal.invalid", {
        method: "POST",
        body: JSON.stringify({
          path: p,
          body: b,
          q,
          session: account.id,
          expected: expected || (p === "/state" ? undefined : null),
        }),
      }),
    );
    return r;
  });
}
export async function safeHandle(req) {
  try {
    return await handle(req);
  } catch (e) {
    return fail(
      e.status || 503,
      e.status
        ? e.message
        : "Service temporairement indisponible. Réessayez dans un instant.",
    );
  }
}
