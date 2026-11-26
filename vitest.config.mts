import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    // Las pruebas viven junto al código que prueban.
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    // Barrera de seguridad: si alguna prueba llegara a tocar la base de
    // datos real, que no pueda hacerlo contra una base que no sea local.
    globalSetup: ["./vitest.global-setup.mts"],
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
