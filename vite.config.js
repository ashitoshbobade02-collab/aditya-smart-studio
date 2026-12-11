import { defineConfig } from "vite";

export default defineConfig({
  // GitHub Pages serves this project from /aditya-smart-studio/.
  // Tauri and local development use relative asset paths.
  base: process.env.GITHUB_PAGES === "true" ? "/aditya-smart-studio/" : "./",
  clearScreen: false,
  server: {
    host: "0.0.0.0",
    port: 1420,
    strictPort: true
  },
  envPrefix: ["VITE_", "TAURI_ENV_*"],
  build: {
    target: process.env.TAURI_ENV_PLATFORM === "windows" ? "chrome105" : "safari13",
    minify: !process.env.TAURI_ENV_DEBUG ? "esbuild" : false,
    sourcemap: !!process.env.TAURI_ENV_DEBUG
  }
});
