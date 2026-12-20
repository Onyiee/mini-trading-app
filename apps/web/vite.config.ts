import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

import { reticle } from "@reticlehq/vite-plugin";
const api = "http://127.0.0.1:3001";

// Reticle is opt-in (`npm run dev:reticle`): its overlay and bridge are only useful while an agent is driving the app.
export default defineConfig(({ mode }) => ({
  plugins: [...(mode === "reticle" ? [reticle()] : []), react(), tailwindcss()],
  server: { host: "127.0.0.1", strictPort: true, proxy: { "/api": api, "/socket.io": { target: api, ws: true } } },
  test: {
    name: "web",
    environment: "jsdom",
    setupFiles: "./test/setup.ts",
  },
}));
