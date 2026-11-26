// Barrera de seguridad: evita que una operación destructiva (vaciar la base,
// aplicar migraciones de desarrollo) o una prueba que toca la base de datos
// real se ejecute por error contra una base remota, como la de producción
// en Neon. La URL de esa base vive en `.env.production.local` (ignorado por
// git), nunca en `.env`, así que lo normal es que ni siquiera esté cargada:
// esta comprobación es la última línea de defensa si alguien la exporta a
// mano para probar algo y se olvida un `DATABASE_URL=...` por delante.
//
// Mismo archivo de entorno que carga Prisma (`prisma7.config.ts`): solo
// `.env.local`, que es el que usa Next en desarrollo.
//
// En CommonJS (no .mjs) a propósito: Playwright carga su configuración con
// `require()`, que no puede cargar un módulo ESM. Vitest, que sí es ESM,
// puede importar nombres de un módulo CommonJS sin problema.
const { config } = require("dotenv");

const HOSTS_LOCALES = new Set(["localhost", "127.0.0.1", "::1"]);

function cargarEntornoLocal() {
  config({ path: ".env.local" });
}

function esUrlLocal(urlBaseDeDatos) {
  if (!urlBaseDeDatos) return false;
  try {
    return HOSTS_LOCALES.has(new URL(urlBaseDeDatos).hostname);
  } catch {
    return false;
  }
}

function comprobarBaseLocal(contexto) {
  cargarEntornoLocal();
  const url = process.env.DATABASE_URL;
  if (!esUrlLocal(url)) {
    console.error(
      `\n✗ "${contexto}" se ha detenido: DATABASE_URL no apunta a una base de datos local ` +
        `(localhost o 127.0.0.1).\n` +
        `  Esto protege una base remota (como la de producción en Neon) de un borrado o cambio accidental.\n` +
        `  Si de verdad hace falta ejecutar esto contra una base remota, hazlo a mano con el comando\n` +
        `  de Prisma correspondiente, fuera de los scripts de npm.\n`,
    );
    process.exit(1);
  }
}

exports.esUrlLocal = esUrlLocal;
exports.comprobarBaseLocal = comprobarBaseLocal;

if (require.main === module) {
  comprobarBaseLocal(process.argv[2] ?? "este script");
}
