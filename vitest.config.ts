import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  define: {
    __VERSION_OUTIL__: JSON.stringify("test"),
    __DATE_CONSTRUCTION__: JSON.stringify("2026-01-01"),
  },
  test: {
    globals: true,
    projects: [
      {
        // Domaine pur et adaptateurs sans navigateur : environnement Node.
        extends: true,
        test: {
          name: "domain",
          environment: "node",
          include: ["tests/domain/**/*.test.ts", "tests/adapters/**/*.test.ts", "tests/content/**/*.test.ts"],
        },
      },
      {
        // Interface React : environnement jsdom.
        extends: true,
        test: {
          name: "ui",
          environment: "jsdom",
          include: ["tests/ui/**/*.test.{ts,tsx}"],
          setupFiles: ["./tests/ui/setup.ts"],
        },
      },
    ],
  },
  resolve: {
    alias: {
      "@domain": path.resolve(import.meta.dirname, "src/domain"),
      "@content": path.resolve(import.meta.dirname, "src/content"),
      "@adapters": path.resolve(import.meta.dirname, "src/adapters"),
      "@app": path.resolve(import.meta.dirname, "src/app"),
    },
  },
});
