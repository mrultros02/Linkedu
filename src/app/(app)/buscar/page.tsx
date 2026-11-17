import { Tarjeta } from "@/components/ui/Tarjeta";
import { sectorDeParametros, textoDeParametros } from "@/lib/filtro-sector";
import { estiloSector } from "@/lib/sectores";

// Pantalla provisional: recoge lo que se busca desde la barra superior para que
// el buscador funcione de punta a punta. La búsqueda real (profesionales por
// sector y habilidades, ordenados por encaje) es el paso siguiente.
export const dynamic = "force-dynamic";

export default async function Buscar({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const sector = sectorDeParametros(params);
  const texto = textoDeParametros(params);

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-2xl font-bold">Búsqueda</h1>
      <Tarjeta className="mt-4 space-y-2">
        <p className="text-slate-700">
          Buscando{texto ? ` «${texto}»` : " sin texto"} en{" "}
          <strong>{sector ? estiloSector(sector).nombre : "todos los sectores"}</strong>.
        </p>
        <p className="text-sm text-slate-500">
          Los resultados de profesionales ordenados por encaje llegan en el paso siguiente.
        </p>
      </Tarjeta>
    </main>
  );
}
