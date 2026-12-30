import {
  S3Client,
  PutObjectCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";
import { readdir, readFile, writeFile, unlink } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
let input = "";
if (process.argv[2]) {
  input = await readFile(process.argv[2], "utf8");
  await unlink(process.argv[2]);
} else for await (const chunk of process.stdin) input += chunk;
const config = JSON.parse(input);
input = "";
const s3 = new S3Client({
  endpoint: config.endpoint,
  region: config.region,
  forcePathStyle: true,
  credentials: { accessKeyId: config.id, secretAccessKey: config.secret },
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});
const root = path.resolve("content/legacy-assets"),
  files = [];
async function walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await walk(p);
    else files.push(p);
  }
}
await walk(root);
const types = {
  ".json": "application/json",
  ".pdf": "application/pdf",
  ".vtt": "text/vtt",
  ".js": "text/javascript",
  ".css": "text/css",
  ".html": "text/html",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};
let next = 0;
const report = [];
async function worker() {
  while (next < files.length) {
    const file = files[next++],
      key = path.relative(root, file).replaceAll("\\", "/"),
      bytes = await readFile(file),
      hash = createHash("sha256").update(bytes).digest("hex");
    await s3.send(
      new PutObjectCommand({
        Bucket: "cap-cge-supports",
        Key: key,
        Body: bytes,
        ContentType: types[path.extname(file)] || "application/octet-stream",
        Metadata: { sha256: hash },
        CacheControl: "private, no-store",
      }),
    );
    const head = await s3.send(
      new HeadObjectCommand({ Bucket: "cap-cge-supports", Key: key }),
    );
    if (head.ContentLength !== bytes.length || head.Metadata.sha256 !== hash)
      throw Error("Écart de contrôle : " + key);
    report.push({ key, bytes: bytes.length, sha256: hash });
    if (report.length % 50 === 0)
      console.log(report.length + " supports transférés et contrôlés");
  }
}
try {
  await Promise.all([worker(), worker(), worker(), worker()]);
  await writeFile(
    "../atelier/operations/REFONTE_GLOBALE_20261230/SUPPORTS_NEON.json",
    JSON.stringify(report, null, 2),
  );
  console.log(
    JSON.stringify({
      uploaded: report.length,
      bytes: report.reduce((n, x) => n + x.bytes, 0),
      private: true,
    }),
  );
} catch (e) {
  console.error("Transfert arrêté : " + (e.name || "Erreur"));
  process.exitCode = 1;
}
