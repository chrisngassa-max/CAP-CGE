import { dress } from "../legacy/collection.mjs";
import { wallet, purchase, filmKey, prices } from "../legacy/boutique.mjs";
import { paris, snapshot, leaderboard } from "../legacy/palmares.mjs";
import { beta, purge, surveyStatus } from "../legacy/beta.mjs";
const tag = "__Host-cap";
const standard = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Content-Security-Policy":
    "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'self'; base-uri 'none'; object-src 'none'; form-action 'self'",
  "X-Robots-Tag": "noindex, nofollow",
};
const json = (data, status = 200, headers = {}) =>
  Response.json(data, { status, headers: { ...standard, ...headers } });
const fail = (code = 400) => json({}, code);
const cookie = (s, t) => ({
  "Set-Cookie":
    tag +
    "=" +
    s +
    "; Path=/; Max-Age=" +
    t +
    "; HttpOnly; Secure; SameSite=Strict",
});
async function digest(v) {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(v),
  );
  return Array.from(new Uint8Array(bytes), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
}
function assert(ok) {
  if (!ok) throw new Error("Donnée non valide");
}
function quiz(s, q, path, d) {
  const t = (s.answers[q.id] ??= {
    tries: [],
    earned: 0,
    hints: [],
    complete: false,
    ok: false,
    percent: 100,
  });
  const keys = q.cles || [q.bonne],
    options = q.choix || q.etiquettes;
  if (t.complete) return;
  if (path === "/hint") {
    if (!t.tries.length && d.step === t.hints.length + 1 && d.step <= 2) {
      t.hints.push(q.indices[d.step - 1]);
      t.percent = 100 - 25 * t.hints.length;
    }
    return;
  }
  const a = d.values;
  assert(
    Array.isArray(a) &&
      a.length === keys.length &&
      a.every((x) => Number.isInteger(x) && x >= 0 && x < options.length),
  );
  if (
    d.attempt !== 1 + t.tries.length ||
    (!t.tries.length && d.seen !== t.hints.length)
  )
    return;
  if (t.tries.length && a.some((x, i) => x === t.tries[0][i] && x !== keys[i]))
    return;
  t.tries.push(a);
  t.hints = [];
  t.missed = keys.map((v, i) => (v === a[i] ? -1 : i)).filter((i) => i >= 0);
  t.ok = !t.missed.length;
  t.complete = t.ok || d.attempt === 2;
  if (!t.ok) {
    t.percent = t.complete ? 0 : 25;
    t.error = q.cles
      ? t.missed
          .map(
            (i) =>
              [
                "Le choix de l’abréviation ne change pas l’ordre des idées dans le message.",
                "Dans la seconde phrase, Léo écrit toujours pour le même lecteur.",
              ][i],
          )
          .join(" ")
      : q.retours[a[0]];
  } else {
    delete t.error;
    if (s.mode !== "off") {
      t.earned = (q.points * t.percent) / 100;
      s.points += t.earned;
      s.credits = Math.floor(s.points / 10);
    }
  }
  if (t.complete)
    Object.assign(t, {
      correct: keys,
      answer: q.cles
        ? keys.map((v, i) => i + 1 + " → " + options[v]).join(" · ")
        : String.fromCharCode(65 + q.bonne) + ". " + options[q.bonne],
      memo: q.retenir,
      explain: q.explication,
    });
}
const emptyState = () =>
  wallet({ points: 0, mode: "off", answers: {}, progress: {} });
function studentAdmin(kv, d, now) {
  const list = kv.get("roster") || [];
  const show = () =>
    json(
      list.map(({ id, name, active, expires, created }) => ({
        id,
        name,
        active,
        created,
        pending: active && expires > now,
        ...kv.get("summary:" + id),
      })),
    );
  if (d.action === "list") return show();
  if (d.action === "create") {
    const name =
      typeof d.name === "string"
        ? d.name.normalize("NFC").trim().replace(/\s+/g, " ")
        : "";
    if (!/^[\p{L}\p{N}][\p{L}\p{N} ._’-]{1,39}$/u.test(name))
      return json(
        { error: "Utilise un pseudonyme de 2 à 40 caractères." },
        400,
      );
    if (list.some((x) => x.name.toLowerCase() === name.toLowerCase()))
      return json({ error: "Ce pseudonyme est déjà utilisé." }, 409);
    const student = {
      id: crypto.randomUUID(),
      name,
      created: now,
      active: true,
      logins: [],
    };
    list.push(student);
    kv.put("roster", list);
    return json({ id: student.id });
  }
  const row = list.find((x) => x.id === d.id);
  if (!row) return fail(404);
  if (d.action === "export")
    return json({
      name: row.name,
      exported: now,
      state: kv.get("student:" + row.id) || emptyState(),
    });
  if (d.action === "issue") {
    if (!row.active || !d.hash) return fail(409);
    row.hash = d.hash;
    row.expires = now + 1800000;
  } else if (d.action === "suspend" || d.action === "activate") {
    if (d.action === "activate" && row.active) return fail(409);
    row.active = d.action === "activate";
    row.logins = [];
    delete row.hash;
    delete row.expires;
  } else if (d.action === "cancel") {
    delete row.hash;
    delete row.expires;
  } else if (d.action === "delete" && !row.active && d.confirm === row.name) {
    list.splice(list.indexOf(row), 1);
    kv.delete("student:" + row.id);
    kv.delete("summary:" + row.id);
    kv.delete("rank:" + row.id);
    kv.delete("beta:" + row.id);
  } else return fail();
  kv.put("roster", list);
  return json({ ok: true });
}
export class LegacyProfile {
  constructor(kv) {
    this.ctx = {
      storage: { kv, getAlarm: async () => null, setAlarm: async () => {} },
    };
  }
  async alarm() {
    const next = purge(this.ctx.storage.kv, Date.now());
    if (next) await this.ctx.storage.setAlarm(next);
  }
  async fetch(req) {
    const { path, session, body: d, q, expected } = await req.json();
    const kv = this.ctx.storage.kv;
    const now = Date.now(),
      sessions = (kv.get("sessions") || []).filter((x) => x.expires > now);
    if (path === "/invite") {
      kv.put("invite", { hash: d.hash, expires: now + 1800000 });
      return json({});
    }
    if (path === "/join") {
      if (d.hash) {
        const list = kv.get("roster") || [];
        const row = list.find(
          (x) => x.active && x.hash === d.hash && x.expires > now,
        );
        if (row) {
          delete row.hash;
          delete row.expires;
          row.logins = [
            ...row.logins.filter((x) => x.expires > now).slice(-4),
            { session, expires: now + 30 * 86400000 },
          ];
          kv.put("roster", list);
          return json({});
        }
        const invitation = kv.get("invite");
        if (
          !invitation ||
          invitation.expires <= now ||
          invitation.hash !== d.hash
        )
          return fail(403);
        kv.delete("invite");
      }
      kv.put("sessions", [
        ...sessions.slice(-4),
        { session, expires: now + 30 * 86400000 },
      ]);
      return json({});
    }
    const owner = sessions.some((x) => x.session === session);
    const list = owner ? [] : kv.get("roster") || [];
    const row = list.find(
      (x) =>
        x.active &&
        x.logins.some((s) => s.session === session && s.expires > now),
    );
    if (!owner && !row) return fail(401);
    const account = owner ? "owner" : row.id;
    if (expected && expected !== account)
      return json(
        { error: "Le compte actif a changé. Recharge la page." },
        409,
      );
    if (path === "/students")
      return owner ? studentAdmin(kv, d, now) : fail(403);
    if (path === "/beta") {
      if (expected !== account) return fail(403);
      const result = beta(kv, row, owner, d, now, json, fail);
      if (
        result.ok &&
        [
          "survey",
          "issue",
          "pulse",
          "consent",
          "ask50",
          "answer50",
          "moment50",
        ].includes(d.action) &&
        !(await this.ctx.storage.getAlarm())
      )
        await this.ctx.storage.setAlarm(now + 30 * 86400000);
      return result;
    }
    if (path === "/logout") {
      if (owner)
        kv.put(
          "sessions",
          sessions.filter((x) => x.session !== session),
        );
      else {
        row.logins = row.logins.filter((x) => x.session !== session);
        kv.put("roster", list);
      }
      return json({}, 200, cookie("", 0));
    }
    if (path === "/auth") return json({});
    if (path === "/ranking") {
      if (
        !["general", "jour", "semaine", "video", "collection"].includes(
          d.period,
        ) ||
        !Number.isInteger(d.video) ||
        d.video < 1 ||
        d.video > 44
      )
        return fail();
      return json(
        leaderboard(
          owner ? kv.get("roster") || [] : list,
          account,
          (id) => kv.get("rank:" + id),
          d.period,
          d.video,
          now,
        ),
      );
    }
    const stateKey = owner ? "state" : "student:" + row.id;
    const s = wallet(kv.get(stateKey) || emptyState());
    delete s.demo;
    if (path === "/state")
      return json({
        state: s,
        owner,
        account,
        ...surveyStatus(kv, row, now),
        name: owner ? "Professeur" : row.name,
        pc: false,
        ai: false,
      });
    if (path === "/owned") return json(s.purchases.map((p) => p.item));
    try {
      if (path === "/answer" || path === "/hint") {
        const before = s.points;
        quiz(s, q, path, d);
        if (s.points > before) s.answers[q.id].day = paris(now);
      } else if (path === "/participation") {
        if (
          owner ||
          expected !== account ||
          typeof d.visible !== "boolean" ||
          (d.visible && s.mode === "off")
        )
          return fail(403);
        s.ranked = d.visible;
        if (d.visible && !s.alias) {
          const used = new Set(list.map((r) => kv.get("rank:" + r.id)?.alias));
          do {
            s.alias = "Joueur " + crypto.randomUUID().slice(0, 8).toUpperCase();
          } while (used.has(s.alias));
        }
      } else if (path === "/progress") {
        assert(
          /^seance-(?:[1-9]|[1-3]\d|4[0-4])$/.test(d.id) &&
            Number.isFinite(d.time) &&
            d.time >= 0 &&
            d.time < 86400,
        );
        s.progress[d.id] = d.time;
        s.last = d.id;
      } else if (path === "/mode") {
        assert(["avatar", "plain", "off"].includes(d.mode));
        s.mode = d.mode;
        if (d.mode === "off") s.ranked = false;
        if (d.mode === "avatar") {
          assert(Number.isInteger(d.avatar) && d.avatar >= 0 && d.avatar < 18);
          s.avatar = d.avatar;
        }
        if (d.look !== undefined) {
          assert(d.mode === "avatar");
          dress(s, d, assert);
        }
      } else if (path === "/buy") {
        assert(
          typeof d.item === "string" &&
            Object.hasOwn(prices, d.item) &&
            expected === account,
        );
        const error = purchase(s, d.item, d.price, prices[d.item], now);
        if (error) return json({ error }, 409);
      } else return fail(404);
      wallet(s);
      kv.put(stateKey, s);
      if (!owner) {
        if (["/answer", "/participation", "/mode"].includes(path)) {
          if (s.ranked && s.mode !== "off")
            kv.put("rank:" + account, snapshot(s));
          else kv.delete("rank:" + account);
        }
        const items = Object.values(s.answers);
        kv.put("summary:" + account, {
          completed: items.filter((x) => x.complete).length,
          correct: items.filter((x) => x.ok).length,
          points: s.points,
          last: s.last,
          updated: now,
        });
      }
      return json(s);
    } catch {
      return fail();
    }
  }
}
