import { spawn } from "node:child_process";
const ps = [
  spawn(process.execPath, ["scripts/local-server.mjs"], { stdio: "inherit" }),
  spawn(
    process.execPath,
    [
      "node_modules/vite/bin/vite.js",
      "apps/web",
      "--config",
      "apps/web/vite.config.mjs",
    ],
    { stdio: "inherit" },
  ),
];
for (const s of ["SIGINT", "SIGTERM"])
  process.on(s, () => {
    for (const p of ps) p.kill();
    process.exit();
  });
