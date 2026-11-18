// Las postulaciones a una búsqueda mía, ordenadas por encaje
// (docs/producto.md). Cierra el paso 5 del flujo principal.
//
// Una búsqueda que no es de mi empresa responde 404, igual que una
// conversación ajena: desde fuera no se distingue de una que no existe.
import Link from "next/link";
import { notFound } from "next/navigation";

import { CabeceraBusqueda } from "@/components/busquedas/CabeceraBusqueda";
import { TarjetaPostulacion } from "@/components/busquedas/TarjetaPostulacion";
import { BarraInferior } from "@/components/layout/BarraInferior";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { idRutaSchema } from "@/schemas/perfil";
import { exigirUsuario } from "@/server/auth/session";
import {
  marcarPostulacionesVistas,
  obtenerBusquedaDeEmpresa,
} from "@/server/queries/postulaciones";
import { obtenerRutaPerfilPropio } from "@/server/queries/perfil";

export const dynamic = "force-dynamic";

export default async function PostulacionesDeBusqueda({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const usuario = await exigirUsuario();
  const { id } = await params;

  const analisis = idRutaSchema.safeParse(id);
  if (!analisis.success) notFound();

  const vista = await obtenerBusquedaDeEmpresa(analisis.data, usuario);
  if (!vista) notFound();

  // Abrir la lista es verlas (ver el comentario de marcarPostulacionesVistas).
  await marcarPostulacionesVistas(vista.busqueda.id);

  const rutaPerfilPropio = await obtenerRutaPerfilPropio(usuario);
  const { busqueda, postulaciones } = vista;

  return (
    <main className="mx-auto max-w-2xl px-4 py-6 pb-24 sm:px-6 lg:pb-6">
      <Link
        href="/busquedas"
        className="inline-flex min-h-11 items-center text-sm font-medium text-brand-700 hover:underline"
      >
        ← Mis búsquedas
      </Link>

      <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">{busqueda.titulo}</h1>

      <div className="mt-4">
        <CabeceraBusqueda busqueda={busqueda} />
      </div>

      <h2 className="mt-6 font-display text-xl font-bold text-slate-900">
        {busqueda.totalPostulaciones === 1
          ? "1 postulación"
          : `${busqueda.totalPostulaciones} postulaciones`}
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        {busqueda.habilidades.length > 0
          ? "Ordenadas por encaje con las habilidades que exige esta búsqueda."
          : "Ordenadas por nombre."}
      </p>

      {postulaciones.length === 0 ? (
        <Tarjeta className="mt-4">
          <p className="text-slate-600">
            Todavía no se ha postulado nadie. Los formadores de este sector ven la búsqueda en su
            portada con su porcentaje de encaje; también puedes buscarlos tú y escribirles.
          </p>
        </Tarjeta>
      ) : (
        <div className="mt-4 space-y-4">
          {postulaciones.map((postulacion) => (
            <TarjetaPostulacion
              key={postulacion.id}
              postulacion={postulacion}
              visitante={{ tipo: "usuario", usuario }}
            />
          ))}
        </div>
      )}

      <BarraInferior rutaPerfilPropio={rutaPerfilPropio} />
    </main>
  );
}
