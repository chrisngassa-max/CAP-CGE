import { test } from "node:test";
import assert from "node:assert/strict";
import { safeHandle } from "../server/handler.mjs";
const req = (p, options) => new Request("https://cap.example" + p, options);
test("no configuration: private routes fail closed, no teaching data is returned", async () => {
  for (const p of [
    "/catalog",
    "/media/seance-1.pdf",
    "/api/admin/overview",
    "/legacy-assets/private/answers-1.json",
  ]) {
    const r = await safeHandle(req(p));
    assert.equal(r.status, 503);
    assert.ok(!(await r.text()).includes("bonne"));
  }
});
test("cross-origin state mutation refused before database access", async () => {
  const r = await safeHandle(
    req("/api/progress", {
      method: "POST",
      headers: {
        Origin: "https://foreign.example",
        "Content-Type": "application/json",
      },
      body: "{}",
    }),
  );
  assert.equal(r.status, 403);
});
test("form submissions and unsafe methods cannot reach state routes", async () => {
  assert.equal(
    (
      await safeHandle(
        req("/api/answer", {
          method: "POST",
          headers: {
            Origin: "https://cap.example",
            "Content-Type": "text/plain",
          },
          body: "{}",
        }),
      )
    ).status,
    415,
  );
  assert.equal(
    (await safeHandle(req("/api/answer", { method: "DELETE" }))).status,
    405,
  );
});
test("public health never discloses a connection string or credential", async () => {
  const r = await safeHandle(req("/api/health"));
  assert.equal(r.status, 200);
  const d = await r.json();
  assert.equal(typeof d.database, "boolean");
  assert.equal(Object.keys(d).includes("DATABASE_URL"), false);
});
