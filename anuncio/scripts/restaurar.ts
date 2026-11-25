// Devuelve la base de datos a los datos iniciales después de una grabación.
//
//   npx tsx anuncio/scripts/restaurar.ts
//
// **No usa `prisma migrate reset`**: no hace falta destruir la base de datos
// para esto. Borra lo que la grabación deja y vuelve a pasar el seed, que es
// idempotente y además devuelve a su sitio el estado de las filas que sí son
// suyas (el `upsert` de postulaciones reescribe `estado`, así que las que la
// grabación marcó como vistas vuelven a ENVIADA).
//
// Qué deja la grabación del anuncio, concretamente:
//   - la **postulación de Adrián** a la búsqueda de DataMind (plano 5), que es
//     una fila nueva: el seed no la borraría, porque no es suya;
//   - las **postulaciones marcadas como vistas** al abrir la lista de una
//     búsqueda (planos 3 y 5), y la de Adrián **aceptada**;
//   - las **sesiones** de las tres cuentas con las que se graba.
//
// Lo que se borra se identifica por el prefijo del id: el seed pone ids a mano
// (`post-`, `visita-`, `busqueda-`, `pub-`, `conv-`…) y todo lo que crea la
// aplicación lleva un id generado. Las publicaciones se borran **antes** que
// las búsquedas: la clave ajena es SetNull, así que una publicación huérfana
// sobreviviría a su búsqueda y seguiría saliendo en el feed de todo el mundo
// (misma trampa anotada en `tests/publicar-busqueda.spec.ts`).
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const URL_BD =
  process.env.DATABASE_URL ?? "postgresql://formalink:formalink_dev@localhost:5433/formalink";

const RAIZ = join(__dirname, "..", "..");

/** Las cuentas con las que se graba (`anuncio/guion.md`). */
const CUENTAS = [
  "admin@nebulasec-academy.test",
  "contacto@datamind-academy.test",
  "adrian.font@correo-demo.test",
];

const LIMPIEZA = [
  `DELETE FROM me_gusta WHERE id NOT LIKE 'like-%'`,
  `DELETE FROM comentarios WHERE id NOT LIKE 'com-%'`,
  `DELETE FROM mensajes WHERE id NOT LIKE 'msg-%'`,
  `DELETE FROM participantes_conversacion WHERE "conversacionId" NOT LIKE 'conv-%'`,
  `DELETE FROM conversaciones WHERE id NOT LIKE 'conv-%'`,
  `DELETE FROM postulaciones WHERE id NOT LIKE 'post-%'`,
  `DELETE FROM visitas_perfil WHERE id NOT LIKE 'visita-%'`,
  `DELETE FROM publicaciones WHERE id NOT LIKE 'pub-%'`,
  `DELETE FROM busquedas_habilidades WHERE "busquedaId" NOT LIKE 'busqueda-%'`,
  `DELETE FROM busquedas WHERE id NOT LIKE 'busqueda-%'`,
  `UPDATE busquedas SET estado = 'ABIERTA' WHERE id LIKE 'busqueda-%'`,
  `DELETE FROM session WHERE "userId" IN (
     SELECT id FROM "user" WHERE email IN (${CUENTAS.map((c) => `'${c}'`).join(", ")})
   )`,
];

function ejecutar(sql: string): void {
  execFileSync("psql", [URL_BD, "-q", "-c", sql], { encoding: "utf8" });
}

function main(): void {
  console.log("Borrando lo que deja la grabación…");
  for (const sql of LIMPIEZA) ejecutar(sql);

  console.log("Pasando el seed otra vez…");
  execFileSync("npm", ["run", "db:seed"], { cwd: RAIZ, stdio: "inherit" });

  console.log("\nDatos restaurados. Compruébalo con:");
  console.log("  npx tsx anuncio/scripts/comprobar-datos.ts");
}

main();
