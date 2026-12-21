import path from "node:path";
import { defineConfig } from "vitest/config";

// Configuração Vitest em ESM (.mts) para testes unitários sem avisos de CJS
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
