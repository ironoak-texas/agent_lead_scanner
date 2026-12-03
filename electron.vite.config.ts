import { resolve } from "node:path";
import { defineConfig } from "electron-vite";
import react from "@vitejs/plugin-react";

const shared = resolve(__dirname, "src/shared");

export default defineConfig({
  main: {
    resolve: { alias: { "@shared": shared } },
    build: {
      rollupOptions: {
        input: {
          // Electron main process
          index: resolve(__dirname, "src/main/index.ts"),
          // Automation engine, forked as an Electron utilityProcess
          engine: resolve(__dirname, "src/engine/index.ts"),
        },
      },
    },
  },
  preload: {
    resolve: { alias: { "@shared": shared } },
  },
  renderer: {
    resolve: {
      alias: {
        "@shared": shared,
        "@renderer": resolve(__dirname, "src/renderer/src"),
      },
    },
    plugins: [react()],
    build: { minify: true },
    server: { port: 5173, strictPort: true },
  },
});
