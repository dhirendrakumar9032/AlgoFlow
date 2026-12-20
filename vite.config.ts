import { defineConfig } from "vite";
export default defineConfig(({ mode }) => ({
  base: "./",
  build: {
    assetsInlineLimit: 1000000,
    cssCodeSplit: false,
    rollupOptions: { output: { inlineDynamicImports: mode === "offline" } },
  },
}));
