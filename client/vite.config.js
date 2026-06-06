import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/**
 * Port the API server runs on during development. The dev server proxies
 * all /api requests here so the client code can use same-origin paths in
 * both development and production.
 */
const API_DEV_PORT = 4178;

/** Port the Vite dev server listens on. */
const CLIENT_DEV_PORT = 5173;

export default defineConfig({
  plugins: [react()],
  server: {
    port: CLIENT_DEV_PORT,
    proxy: {
      "/api": {
        target: `http://localhost:${API_DEV_PORT}`,
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: "dist",
  },
});
