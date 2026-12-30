// Isolated video gateway. The existing application Worker is never replaced.
export default {
  async fetch(req, env) {
    const headers = {
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    };
    const deny = (status) => new Response(null, { status, headers });
    if (!["GET", "HEAD"].includes(req.method)) return deny(405);
    const url = new URL(req.url),
      n = Number(url.searchParams.get("n")),
      expires = Number(url.searchParams.get("e")),
      signature = url.searchParams.get("s") || "";
    const now = Math.floor(Date.now() / 1000);
    if (
      !Number.isInteger(n) ||
      n < 1 ||
      n > 44 ||
      !Number.isSafeInteger(expires) ||
      expires <= now ||
      expires > now + 7250 ||
      !/^[a-f0-9]{64}$/.test(signature) ||
      !env.GATEWAY_SECRET
    )
      return deny(403);
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(env.GATEWAY_SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"],
    );
    const sig = Uint8Array.from(signature.match(/../g), (v) => parseInt(v, 16));
    if (
      !(await crypto.subtle.verify(
        "HMAC",
        key,
        sig,
        new TextEncoder().encode(n + ":" + expires),
      ))
    )
      return deny(403);
    const name = "cap-cge-seance-" + String(n).padStart(2, "0") + "-mobile.mp4",
      meta = await env.VIDEOS.head(name);
    if (!meta) return deny(404);
    let a = 0,
      b = meta.size - 1;
    const range = req.headers.get("range");
    if (range) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!m || (!m[1] && !m[2])) return deny(416);
      a = m[1] ? Number(m[1]) : Math.max(0, meta.size - Number(m[2]));
      if (m[1] && m[2]) b = Math.min(b, Number(m[2]));
      if (
        !Number.isSafeInteger(a) ||
        !Number.isSafeInteger(b) ||
        a > b ||
        a >= meta.size
      )
        return new Response(null, {
          status: 416,
          headers: { ...headers, "Content-Range": "bytes */" + meta.size },
        });
    }
    const out = {
      ...headers,
      "Content-Type": "video/mp4",
      "Accept-Ranges": "bytes",
      "Content-Length": String(b - a + 1),
      ETag: meta.httpEtag,
    };
    if (range) out["Content-Range"] = "bytes " + a + "-" + b + "/" + meta.size;
    const object =
      req.method === "HEAD"
        ? null
        : await env.VIDEOS.get(name, {
            range: { offset: a, length: b - a + 1 },
          });
    return new Response(object?.body || null, {
      status: range ? 206 : 200,
      headers: out,
    });
  },
};
