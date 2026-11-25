// ¿La base de datos ha quedado igual que los datos iniciales?
//
// El recorrido del anuncio **escribe** en la base de datos aunque no se envíe
// ningún formulario: abrir la lista de postulaciones de una búsqueda las marca
// como vistas, visitar un perfil deja una visita registrada, y el plano doble
// crea una postulación y la acepta. Por eso, después de cada grabación se
// vuelve a cargar el seed y se comprueba aquí que no ha quedado rastro.
//
//   npx tsx anuncio/scripts/comprobar-datos.ts --guardar   # fija la referencia
//   npx tsx anuncio/scripts/comprobar-datos.ts             # compara (sale 1 si difiere)
//
// La referencia (`anuncio/datos-del-seed.json`) se comitea: así la comprobación
// vale también en otra máquina y en otro día, sin tener que fiarse de que quien
// la hizo tuviera el seed limpio.
//
// Qué se compara y qué no:
//   - el **recuento de las 26 tablas** de datos, que es lo que delata una fila
//     nueva. La base de datos tiene 29 tablas en `public`: los 28 modelos de
//     `prisma/schema.prisma` más `_prisma_migrations`. Las tres que faltan
//     hasta 29 son justo las que se excluyen abajo, y ninguna guarda datos del
//     producto: `_prisma_migrations` es el registro de migraciones de Prisma,
//     y `session` y `verification` las llena cualquier inicio de sesión;
//   - el **id y el estado** de las tablas cuyos identificadores pone el seed a
//     mano (búsquedas, postulaciones, publicaciones, visitas…), que es lo que
//     delata un cambio de estado sin cambio de recuento;
//   - **nunca las marcas de tiempo**: `createdAt` cambia en cada seed, así que
//     compararlas daría un fallo en cada ejecución y no diría nada;
//   - **nunca `session` ni `verification`**: el seed no escribe ni una fila en
//     ellas y cualquier inicio de sesión, también el del navegador de quien
//     trabaja aquí, las llena. Compararlas daría un fallo que no habla del
//     anuncio. Las sesiones que abre la grabación las cierra `restaurar.ts`.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const URL_BD =
  process.env.DATABASE_URL ?? "postgresql://formalink:formalink_dev@localhost:5433/formalink";

const RUTA_REFERENCIA = join(__dirname, "..", "datos-del-seed.json");

/** Consulta directa, como en `tests/ayudas.ts`: sin cliente de Prisma. */
function consultar(sql: string): string[] {
  const salida = execFileSync("psql", [URL_BD, "-t", "-A", "-F", "|", "-c", sql], {
    encoding: "utf8",
  }).trim();
  return salida === "" ? [] : salida.split("\n");
}

/**
 * Las tablas cuyos ids los escribe el seed a mano, con la columna que puede
 * cambiar sin que cambie el recuento. Las cuentas (`user`, `account`) no están:
 * sus ids los genera Better Auth y son distintos en cada seed.
 */
const TABLAS_CON_ID_ESTABLE: { tabla: string; columnas: string[] }[] = [
  { tabla: "busquedas", columnas: ["estado"] },
  { tabla: "postulaciones", columnas: ["estado"] },
  { tabla: "publicaciones", columnas: ["tipo"] },
  { tabla: "visitas_perfil", columnas: [] },
  { tabla: "cursos", columnas: [] },
  { tabla: "certificaciones", columnas: [] },
  { tabla: "conversaciones", columnas: [] },
  { tabla: "mensajes", columnas: [] },
  { tabla: "comentarios", columnas: [] },
];

type Huella = {
  recuentos: Record<string, number>;
  filas: Record<string, string[]>;
};

function huella(): Huella {
  const tablas = consultar(
    `SELECT tablename FROM pg_tables
     WHERE schemaname = 'public'
       AND tablename NOT IN ('_prisma_migrations', 'session', 'verification')
     ORDER BY tablename`,
  );

  const recuentos: Record<string, number> = {};
  for (const tabla of tablas) {
    recuentos[tabla] = Number(consultar(`SELECT count(*) FROM "${tabla}"`)[0]);
  }

  const filas: Record<string, string[]> = {};
  for (const { tabla, columnas } of TABLAS_CON_ID_ESTABLE) {
    const seleccion = ["id", ...columnas].map((c) => `"${c}"`).join(` || '|' || `);
    filas[tabla] = consultar(`SELECT ${seleccion} FROM "${tabla}" ORDER BY id`);
  }

  return { recuentos, filas };
}

function diferencias(referencia: Huella, actual: Huella): string[] {
  const problemas: string[] = [];

  const tablas = new Set([...Object.keys(referencia.recuentos), ...Object.keys(actual.recuentos)]);
  for (const tabla of [...tablas].sort()) {
    const antes = referencia.recuentos[tabla];
    const ahora = actual.recuentos[tabla];
    if (antes !== ahora) {
      problemas.push(`${tabla}: ${antes ?? "(no existía)"} filas en el seed, ${ahora ?? "(no existe)"} ahora`);
    }
  }

  for (const tabla of Object.keys(referencia.filas)) {
    const antes = referencia.filas[tabla] ?? [];
    const ahora = actual.filas[tabla] ?? [];
    const sobran = ahora.filter((fila) => !antes.includes(fila));
    const faltan = antes.filter((fila) => !ahora.includes(fila));
    for (const fila of faltan) problemas.push(`${tabla}: falta la fila "${fila}"`);
    for (const fila of sobran) problemas.push(`${tabla}: sobra o ha cambiado la fila "${fila}"`);
  }

  return problemas;
}

function main(): void {
  const guardar = process.argv.includes("--guardar");
  const actual = huella();

  if (guardar) {
    writeFileSync(RUTA_REFERENCIA, `${JSON.stringify(actual, null, 2)}\n`, "utf8");
    const total = Object.values(actual.recuentos).reduce((a, b) => a + b, 0);
    console.log(`Referencia guardada: ${Object.keys(actual.recuentos).length} tablas, ${total} filas.`);
    console.log(`  ${RUTA_REFERENCIA}`);
    return;
  }

  if (!existsSync(RUTA_REFERENCIA)) {
    console.error(
      `No hay referencia en ${RUTA_REFERENCIA}.\n` +
        `Carga el seed limpio (npm run db:reset) y ejecuta esto con --guardar.`,
    );
    process.exit(1);
  }

  const referencia = JSON.parse(readFileSync(RUTA_REFERENCIA, "utf8")) as Huella;
  const problemas = diferencias(referencia, actual);

  if (problemas.length === 0) {
    const total = Object.values(actual.recuentos).reduce((a, b) => a + b, 0);
    console.log(`Los datos están idénticos al seed: ${Object.keys(actual.recuentos).length} tablas, ${total} filas.`);
    return;
  }

  console.error(`La base de datos NO ha quedado igual que el seed (${problemas.length} diferencias):`);
  for (const problema of problemas) console.error(`  - ${problema}`);
  console.error(`\nCarga el seed otra vez: npm run db:reset`);
  process.exit(1);
}

main();
