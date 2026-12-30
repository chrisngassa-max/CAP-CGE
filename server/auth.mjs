const allowed = new Set([
  "get-session",
  "email-otp/send-verification-otp",
  "sign-in/email-otp",
  "sign-out",
]);
function base() {
  const u = new URL(process.env.NEON_AUTH_BASE_URL);
  if (u.protocol !== "https:" || !/(^|\.)neon\.tech$/.test(u.hostname))
    throw Error("Domaine Neon Auth non autorisé.");
  return u.href.replace(/\/$/, "");
}
export async function authRequest(path, req) {
  if (!allowed.has(path))
    return Response.json({ error: "Action inconnue." }, { status: 404 });
  const headers = {
    "Content-Type": "application/json",
    Cookie: req.headers.get("cookie") || "",
    Origin: process.env.APP_ORIGIN || new URL(req.url).origin,
  };
  const body = req.method === "POST" ? await req.text() : undefined;
  if (body && body.length > 2048)
    return Response.json({ error: "Demande trop longue." }, { status: 413 });
  const upstream = await fetch(base() + "/" + path, {
    method: req.method,
    headers,
    body,
    redirect: "manual",
    signal: AbortSignal.timeout(15000),
  });
  const h = new Headers({
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  });
  for (const c of upstream.headers.getSetCookie())
    h.append("Set-Cookie", c.replace(/;\s*Domain=[^;]+/gi, ""));
  return new Response(upstream.body, { status: upstream.status, headers: h });
}
export async function session(req) {
  const response = await authRequest(
    "get-session",
    new Request(req.url, { headers: req.headers }),
  );
  if (!response.ok) return null;
  const data = await response.json();
  return data?.user && data?.session ? data : null;
}
