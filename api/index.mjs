import { safeHandle } from "../server/handler.mjs";
export default async function handler(req, res) {
  const host = req.headers.host,
    proto = req.headers["x-forwarded-proto"] || "https";
  const request = new Request(`${proto}://${host}${req.url}`, {
    method: req.method,
    headers: req.headers,
    body: ["GET", "HEAD"].includes(req.method)
      ? undefined
      : JSON.stringify(req.body || {}),
  });
  const result = await safeHandle(request);
  res.statusCode = result.status;
  for (const [k, v] of result.headers)
    if (k.toLowerCase() !== "set-cookie") res.setHeader(k, v);
  const cookies = result.headers.getSetCookie();
  if (cookies.length) res.setHeader("Set-Cookie", cookies);
  res.end(Buffer.from(await result.arrayBuffer()));
}
