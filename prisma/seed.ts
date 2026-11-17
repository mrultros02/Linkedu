// Datos iniciales. Todo ficticio. Idempotente: se puede ejecutar varias veces.
// Por ahora solo la taxonomía de sectores; el resto lo añade el agente `modelador-datos`.
import { PrismaPg } from "@prisma/adapter-pg";
import { config } from "dotenv";

import { PrismaClient } from "../src/generated/prisma/client";

config({ path: ".env.local" });

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

// Colores según docs/guia-visual.md
const SECTORES = [
  { codigo: "ciberseguridad", nombre: "Ciberseguridad", color: "#9D174D" },
  { codigo: "cloud-devops", nombre: "Cloud y DevOps", color: "#0369A1" },
  { codigo: "desarrollo-software", nombre: "Desarrollo de software", color: "#C2410C" },
  { codigo: "datos-ia", nombre: "Datos e IA", color: "#7C3AED" },
];

async function main() {
  for (const sector of SECTORES) {
    await db.sector.upsert({
      where: { codigo: sector.codigo },
      update: { nombre: sector.nombre, color: sector.color },
      create: sector,
    });
  }

  console.log(`Sectores cargados: ${SECTORES.length}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
