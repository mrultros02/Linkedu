// Configuración de Prisma 7. La URL de la base de datos ya no va en schema.prisma.
// Usamos .env.local como único archivo de entorno (es el que carga Next.js de serie).
import { config } from "dotenv";
import { defineConfig } from "prisma/config";

config({ path: ".env.local" });

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: process.env["DATABASE_URL"],
  },
  // Prisma 7 ya no lanza el seed automáticamente tras migrate dev: hay que declararlo aquí.
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
});
