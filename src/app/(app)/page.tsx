// Portada provisional: comprueba que el armazón y el filtro de sector funcionan.
// La portada real (tres columnas, compositor y feed) la construye `frontend-dev`.
import { Tarjeta } from "@/components/ui/Tarjeta";
import { sectorDeParametros } from "@/lib/filtro-sector";
import { estiloSector } from "@/lib/sectores";
import { obtenerVisitante } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export default async function Portada({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [visitante, params] = await Promise.all([obtenerVisitante(), searchParams]);
  const sector = sectorDeParametros(params);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-2xl font-bold">Feed</h1>
      <Tarjeta className="mt-4 space-y-1">
        <p className="text-slate-700">
          Filtrando por <strong>{sector ? estiloSector(sector).nombre : "todos los sectores"}</strong>.
        </p>
        <p className="text-sm text-slate-500">
          {visitante.tipo === "usuario"
            ? `Has entrado como ${visitante.usuario.name}.`
            : "Estás mirando como invitado."}
        </p>
      </Tarjeta>
    </main>
  );
}
