import { test } from "node:test";
import assert from "node:assert/strict";
import { authRequest } from "../server/auth.mjs";

test("same-origin session response preserves HttpOnly cookie without exposing the bearer token", async () => {
  const originalFetch = globalThis.fetch;
  const originalBase = process.env.NEON_AUTH_BASE_URL;
  process.env.NEON_AUTH_BASE_URL = "https://example.neon.tech/auth";
  globalThis.fetch = async () => Response.json(
    { user: { id: "test" }, session: { id: "session", token: "sensitive-session" } },
    { headers: { "Set-Cookie": "session=test; Domain=example.neon.tech; HttpOnly; Secure; SameSite=Lax" } },
  );
  try {
    const response = await authRequest("get-session", new Request("https://cap.example/api/auth/get-session"));
    const body = await response.json();
    assert.equal(body.session.id, "session");
    assert.equal(body.session.token, undefined);
    assert.match(response.headers.get("set-cookie"), /HttpOnly/);
    assert.doesNotMatch(response.headers.get("set-cookie"), /Domain=/i);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalBase === undefined) delete process.env.NEON_AUTH_BASE_URL;
    else process.env.NEON_AUTH_BASE_URL = originalBase;
  }
});
