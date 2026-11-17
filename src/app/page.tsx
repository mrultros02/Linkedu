// Página provisional. Comprueba que los tokens y los componentes de la guía
// visual funcionan contra datos reales. La portada definitiva y el feed los
// construye `frontend-dev`.
import { Avatar } from "@/components/ui/Avatar";
import { DistintivoVerificado } from "@/components/ui/DistintivoVerificado";
import { EtiquetaSector } from "@/components/ui/EtiquetaSector";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { db } from "@/server/db";

export const dynamic = "force-dynamic";

export default async function Inicio() {
  const [sectores, empresas] = await Promise.all([
    db.sector.findMany({ orderBy: { nombre: "asc" } }),
    db.empresa.findMany({
      take: 4,
      orderBy: { nombre: "asc" },
      include: {
        user: { select: { name: true } },
        sectores: { include: { sector: { select: { codigo: true, nombre: true } } } },
      },
    }),
  ]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-brand-700">FormaLink</h1>
      <p className="mt-2 max-w-xl text-slate-600">
        Red social profesional para empresas de formación y los formadores y creadores de
        contenido de su sector.
      </p>

      <h2 className="mt-10 font-display text-xl font-semibold">Sectores</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {sectores.map((sector) => (
          <li key={sector.id}>
            <EtiquetaSector codigo={sector.codigo} nombre={sector.nombre} />
          </li>
        ))}
      </ul>

      <h2 className="mt-10 font-display text-xl font-semibold">
        Empresas de formación ({empresas.length})
      </h2>
      <ul className="mt-3 grid gap-4 sm:grid-cols-2">
        {empresas.map((empresa) => {
          const sectorPrincipal = empresa.sectores[0]?.sector;

          return (
            <li key={empresa.id}>
              <Tarjeta className="flex items-start gap-3">
                <Avatar nombre={empresa.nombre} foto={empresa.logo} sector={sectorPrincipal?.codigo} />
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 font-display font-semibold">
                    {empresa.nombre}
                    {empresa.verificada ? <DistintivoVerificado /> : null}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {empresa.sectores.map(({ sector }) => (
                      <EtiquetaSector key={sector.codigo} codigo={sector.codigo} nombre={sector.nombre} />
                    ))}
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-600">{empresa.descripcion}</p>
                </div>
              </Tarjeta>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
