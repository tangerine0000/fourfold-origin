import { defineConfig } from "vite";

export default defineConfig({
  build: {
    ssr: "server/index.ts",
    outDir: "dist-server",
    emptyOutDir: true,
    target: "node22",
    rollupOptions: {
      external: ["ws", /^node:/],
      output: {
        format: "es",
        entryFileNames: "index.js",
      },
    },
  },
});
