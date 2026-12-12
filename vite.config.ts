import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";
import { readFileSync } from "node:fs";
import path from "node:path";

const paquet = JSON.parse(readFileSync(path.resolve(import.meta.dirname, "package.json"), "utf8")) as {
  version: string;
};

export default defineConfig({
  base: "./",
  plugins: [react(), viteSingleFile()],
  define: {
    __VERSION_OUTIL__: JSON.stringify(paquet.version),
    __DATE_CONSTRUCTION__: JSON.stringify(new Intl.DateTimeFormat("fr-CA", { timeZone: "America/Toronto" }).format(new Date())),
  },
  resolve: {
    alias: {
      "@domain": path.resolve(import.meta.dirname, "src/domain"),
      "@content": path.resolve(import.meta.dirname, "src/content"),
      "@adapters": path.resolve(import.meta.dirname, "src/adapters"),
      "@app": path.resolve(import.meta.dirname, "src/app"),
    },
  },
  build: {
    target: "es2022",
    cssCodeSplit: false,
    assetsInlineLimit: 100000000,
    chunkSizeWarningLimit: 100000000,
  },
});
