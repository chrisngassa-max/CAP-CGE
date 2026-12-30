import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";
try {
  process.loadEnvFile(".env");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
neonConfig.webSocketConstructor = ws;
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 3,
  connectionTimeoutMillis: 10000,
});
export const configured = () =>
  Boolean(process.env.DATABASE_URL && process.env.NEON_AUTH_BASE_URL);
export async function accountFor(user) {
  if (!user?.id || !user.emailVerified)
    throw Object.assign(Error("Adresse non vérifiée."), { status: 401 });
  const admins = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);
  const role = admins.includes(user.email?.toLowerCase()) ? "admin" : "student";
  const result = await pool.query(
    `INSERT INTO app_accounts(auth_user_id,display_name,role,active) VALUES($1,$2,$3,$4) ON CONFLICT(auth_user_id) DO UPDATE SET role=EXCLUDED.role RETURNING *`,
    [user.id, (user.name || "Étudiant").slice(0, 40), role, role === "admin"],
  );
  if (!result.rows[0].active)
    throw Object.assign(
      Error("Accès non activé. Contactez l’administrateur."),
      { status: 403 },
    );
  return result.rows[0];
}
export async function limited(key, max = 12, seconds = 60) {
  const r = await pool.query(
    `INSERT INTO app_rate_limits(key,count,window_start) VALUES($1,1,now()) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN app_rate_limits.window_start<now()-$2*interval '1 second' THEN 1 ELSE app_rate_limits.count+1 END,window_start=CASE WHEN app_rate_limits.window_start<now()-$2*interval '1 second' THEN now() ELSE app_rate_limits.window_start END RETURNING count`,
    [key, seconds],
  );
  return r.rows[0].count <= max;
}
export async function transact(account, run) {
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    // Preserve the legacy cross-account leaderboard and wallet transaction semantics.
    // A bounded pilot uses one advisory lock. Split storage by account before large-scale rollout.
    await c.query("SELECT pg_advisory_xact_lock(hashtext('cap-cge-state-v1'))");
    const { rows } = await c.query("SELECT key,value FROM app_kv");
    const roster = (
      await c.query(
        "SELECT id,display_name,active,created_at FROM app_accounts",
      )
    ).rows.map((a) => ({
      id: a.id,
      name: a.display_name,
      active: a.active,
      created: +new Date(a.created_at),
      logins:
        a.id === account.id
          ? [{ session: account.id, expires: Date.now() + 60000 }]
          : [],
    }));
    const values = new Map(rows.map((x) => [x.key, x.value])),
      writes = new Map(),
      deletes = new Set();
    values.set("roster", roster);
    values.set(
      "sessions",
      account.role === "admin"
        ? [{ session: account.id, expires: Date.now() + 60000 }]
        : [],
    );
    const virtual = new Set(["roster", "sessions", "invite"]);
    const kv = {
      get: (k) => values.get(k),
      put: (k, v) => {
        values.set(k, v);
        if (!virtual.has(k)) {
          writes.set(k, v);
          deletes.delete(k);
        }
      },
      delete: (k) => {
        values.delete(k);
        if (!virtual.has(k)) {
          writes.delete(k);
          deletes.add(k);
        }
      },
    };
    const result = await run(kv);
    for (const [k, v] of writes)
      await c.query(
        "INSERT INTO app_kv(key,value) VALUES($1,$2) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value,updated_at=now()",
        [k, JSON.stringify(v)],
      );
    for (const k of deletes)
      await c.query("DELETE FROM app_kv WHERE key=$1", [k]);
    await c.query("COMMIT");
    return result;
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}
