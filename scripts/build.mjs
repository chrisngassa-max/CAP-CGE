import { build } from "vite";
await build({
  configFile: "apps/web/vite.config.mjs",
  root: "apps/web",
  build: { outDir: "../../dist", emptyOutDir: true, sourcemap: false },
});
