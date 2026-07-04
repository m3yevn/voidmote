import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  root: resolve(__dirname),
  base: "/play/",
  build: {
    outDir: resolve(__dirname, "../public/play"),
    emptyOutDir: true,
  },
});
