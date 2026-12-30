import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 18890,
    strictPort: true,
    proxy: {
      "/api": "http://127.0.0.1:18891",
      "/atelier": "http://127.0.0.1:18891",
      "/legacy-assets": "http://127.0.0.1:18891",
      "/catalog": "http://127.0.0.1:18891",
      "/state": "http://127.0.0.1:18891",
      "/media": "http://127.0.0.1:18891",
    },
  },
});
