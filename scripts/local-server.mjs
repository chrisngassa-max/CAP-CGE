import http from "node:http";
import { safeHandle } from "../server/handler.mjs";
const port = 18891;
http
  .createServer(async (req, res) => {
    let body = "";
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 10000) {
        res.writeHead(413);
        res.end();
        return;
      }
    }
    const r = await safeHandle(
      new Request("http://127.0.0.1:18890" + req.url, {
        method: req.method,
        headers: req.headers,
        body: ["GET", "HEAD"].includes(req.method) ? undefined : body,
      }),
    );
    res.writeHead(r.status, Object.fromEntries(r.headers));
    res.end(Buffer.from(await r.arrayBuffer()));
  })
  .listen(port, "127.0.0.1", () => console.log("API locale : " + port));
