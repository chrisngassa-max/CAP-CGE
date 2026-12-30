import { test } from "node:test";
import assert from "node:assert/strict";
import { wallet, purchase, prices } from "../legacy/boutique.mjs";
import { leaderboard, paris, monday } from "../legacy/palmares.mjs";
import { LegacyProfile } from "../server/legacy-profile.mjs";
test("wallet spending does not modify points and repeated purchase is idempotent", () => {
  const s = wallet({ points: 4000, purchases: [] });
  purchase(s, "1", 100, 100, 1);
  purchase(s, "1", 100, 100, 2);
  assert.equal(s.points, 4000);
  assert.equal(s.balance, 300);
  assert.equal(s.purchases.length, 1);
  assert.deepEqual(prices, { 1: null, 2: null, 3: null });
});
test("suspended accounts excluded, tied ranks 1 1 3 retained", () => {
  const v = { a: 30, b: 30, c: 20, d: 100 };
  const rows = leaderboard(
    Object.keys(v).map((id) => ({ id, active: id !== "d" })),
    "a",
    (id) => ({ alias: id, total: v[id], videos: {}, days: {} }),
    "general",
    1,
    Date.now(),
  ).rows;
  assert.deepEqual(
    rows.map((x) => x.rank),
    [1, 1, 3],
  );
  assert.ok(!rows.some((x) => x.alias === "d"));
});
test("daily and weekly boundaries use Paris time", () => {
  assert.equal(paris(Date.parse("2026-12-27T23:15:00Z")), "2026-12-28");
  assert.equal(monday("2026-12-30"), "2026-12-28");
});
test("two repeated successful quiz sends cannot award points twice", async () => {
  const rows = new Map([
    ["sessions", [{ session: "owner-token", expires: Date.now() + 60000 }]],
    ["state", { points: 0, mode: "plain", answers: {}, progress: {} }],
  ]);
  const kv = {
    get: (k) => rows.get(k),
    put: (k, v) => rows.set(k, v),
    delete: (k) => rows.delete(k),
  };
  const p = new LegacyProfile(kv);
  const q = {
    id: "V01-P01-01",
    bonne: 1,
    choix: ["a", "b"],
    points: 10,
    indices: ["i", "j"],
    retours: ["non", "oui"],
    retenir: "m",
    explication: "e",
  };
  const send = () =>
    p.fetch(
      new Request("https://internal.invalid", {
        method: "POST",
        body: JSON.stringify({
          path: "/answer",
          session: "owner-token",
          q,
          expected: "owner",
          body: { values: [1], attempt: 1, seen: 0 },
        }),
      }),
    );
  assert.equal((await send()).status, 200);
  assert.equal((await send()).status, 200);
  assert.equal(rows.get("state").points, 10);
});
