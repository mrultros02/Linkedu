// Página provisional: sirve para comprobar que el servidor lee de PostgreSQL.
// Las pantallas reales las construye `frontend-dev` siguiendo docs/guia-visual.md.
import { db } from "@/server/db";

// Sin esto, Next prerenderizaría la página al compilar y los datos quedarían congelados.
// Las pantallas con sesión serán dinámicas solas (leen la cookie de sesión).
export const dynamic = "force-dynamic";

export default async function Inicio() {
  const sectores = await db.sector.findMany({ orderBy: { nombre: "asc" } });

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-3xl font-bold">FormaLink</h1>
      <p className="mt-2 text-slate-600">
        Red social profesional para empresas de formación y formadores.
      </p>

      <h2 className="mt-8 text-xl font-semibold">
        Sectores leídos de la base de datos ({sectores.length})
      </h2>
      <ul className="mt-4 space-y-2">
        {sectores.map((sector) => (
          <li key={sector.id} className="flex items-center gap-3">
            <span
              aria-hidden
              className="size-4 rounded-full"
              style={{ backgroundColor: sector.color }}
            />
            <span>{sector.nombre}</span>
            <code className="text-sm text-slate-500">{sector.codigo}</code>
          </li>
        ))}
      </ul>
    </main>
  );
}
