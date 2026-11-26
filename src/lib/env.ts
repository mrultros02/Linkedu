// Variables de entorno validadas al arrancar: si falta algo, la aplicación
// falla enseguida y con un mensaje claro, en vez de romperse más tarde.
import { z } from "zod";

const esquema = z.object({
  DATABASE_URL: z
    .string()
    .min(1, "Falta DATABASE_URL. Copia .env.example como .env.local y arranca la base de datos con `npm run db:up`.")
    .refine(
      (url) => url.startsWith("postgresql://") || url.startsWith("postgres://"),
      "DATABASE_URL tiene que ser una cadena de PostgreSQL (postgresql:// o postgres://).",
    ),
  BETTER_AUTH_SECRET: z
    .string()
    .min(16, "BETTER_AUTH_SECRET es demasiado corto. Genera uno con: openssl rand -base64 32"),
  BETTER_AUTH_URL: z.string().url("BETTER_AUTH_URL tiene que ser una URL completa."),
});

const resultado = esquema.safeParse({
  DATABASE_URL: process.env.DATABASE_URL,
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
});

if (!resultado.success) {
  const problemas = resultado.error.issues
    .map((issue) => `  · ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
  throw new Error(`Configuración incompleta en .env.local:\n${problemas}`);
}

export const env = resultado.data;
