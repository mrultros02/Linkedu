// Acceso a la base de datos. En Prisma 7 el cliente necesita un "driver adapter":
// usamos `pg`, que es JavaScript puro (nada que compilar).
// En desarrollo guardamos la instancia en globalThis para que el recarga-en-caliente
// de Next no abra una conexión nueva en cada cambio de archivo.
import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";

const crearCliente = () => {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error(
      "Falta DATABASE_URL. Copia .env.example como .env.local y arranca la base de datos con `npm run db:up`.",
    );
  }

  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
};

const globalParaPrisma = globalThis as unknown as {
  prisma?: ReturnType<typeof crearCliente>;
};

export const db = globalParaPrisma.prisma ?? crearCliente();

if (process.env.NODE_ENV !== "production") {
  globalParaPrisma.prisma = db;
}
