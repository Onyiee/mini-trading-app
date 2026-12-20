import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

import { reticle } from "@reticlehq/vite-plugin";
const api = "http://127.0.0.1:3001";

export default defineConfig({
  plugins: [reticle(), react(), tailwindcss()],
  server: { host: "127.0.0.1", strictPort: true, proxy: { "/api": api, "/socket.io": { target: api, ws: true } } },
  test: {
    name: "web",
    environment: "jsdom",
    globalSetup: "./test/global-setup.ts",
    setupFiles: "./test/setup.ts",
  },
});
