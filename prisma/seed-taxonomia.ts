// Solo la taxonomía (sectores y habilidades): sin cuentas, sin contraseñas,
// nada ficticio marcado como verificado o premium. A diferencia de
// `seed.ts`, este sí se puede ejecutar contra producción: sin sectores ni
// habilidades no se puede ni registrar un profesional ni publicar una
// búsqueda, así que la aplicación necesita esto para funcionar.
//
// Uso contra una base remota (producción en Neon, por ejemplo):
//   DATABASE_URL="<cadena de conexión>" npx tsx prisma/seed-taxonomia.ts
import { config } from "dotenv";

config({ path: ".env.local" });

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";
import { sembrarTaxonomia } from "./sembrar-taxonomia";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

sembrarTaxonomia(db)
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
