// Una búsqueda publicada, con dos lecturas de la misma dirección:
//
//  - la empresa que la publicó ve **sus postulaciones**, ordenadas por encaje
//    (docs/producto.md): es el paso 5 del flujo principal;
//  - cualquier otra persona ve **la búsqueda entera** con su encaje y el
//    botón de postularse.
//
// Es la misma URL a propósito: una búsqueda es una sola cosa, y así el enlace
// que comparte una empresa funciona para quien lo reciba. Lo que no sale
// nunca fuera de la empresa es quién se ha postulado.
import Link from "next/link";
import { notFound } from "next/navigation";

import { BusquedaPublicaPantalla } from "@/components/busquedas/BusquedaPublicaPantalla";
import { CabeceraBusqueda } from "@/components/busquedas/CabeceraBusqueda";
import { TarjetaPostulacion } from "@/components/busquedas/TarjetaPostulacion";
import { BarraInferior } from "@/components/layout/BarraInferior";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { idRutaSchema } from "@/schemas/perfil";
import { obtenerVisitante } from "@/server/auth/session";
import {
  marcarPostulacionesVistas,
  obtenerBusquedaDeEmpresa,
  obtenerBusquedaPublica,
} from "@/server/queries/postulaciones";
import { obtenerRutaPerfilPropio } from "@/server/queries/perfil";

export const dynamic = "force-dynamic";

export default async function PaginaBusqueda({ params }: { params: Promise<{ id: string }> }) {
  const [visitante, { id }] = await Promise.all([obtenerVisitante(), params]);

  const analisis = idRutaSchema.safeParse(id);
  if (!analisis.success) notFound();

  const usuario = visitante.tipo === "usuario" ? visitante.usuario : null;
  const rutaPerfilPropio = usuario ? await obtenerRutaPerfilPropio(usuario) : null;

  // Primero, ¿es mía? Solo la empresa que la publicó ve las postulaciones.
  const vista = usuario ? await obtenerBusquedaDeEmpresa(analisis.data, usuario) : null;

  if (!vista) {
    const publica = await obtenerBusquedaPublica(analisis.data, visitante);
    if (!publica) notFound();

    return (
      <main className="mx-auto max-w-2xl px-4 py-6 pb-24 sm:px-6 lg:pb-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          {publica.titulo}
        </h1>
        <div className="mt-4">
          <BusquedaPublicaPantalla busqueda={publica} visitante={visitante} />
        </div>
        <BarraInferior rutaPerfilPropio={rutaPerfilPropio} />
      </main>
    );
  }

  // Abrir la lista es verlas (ver el comentario de marcarPostulacionesVistas).
  await marcarPostulacionesVistas(vista.busqueda.id);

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
              visitante={visitante}
            />
          ))}
        </div>
      )}

      <BarraInferior rutaPerfilPropio={rutaPerfilPropio} />
    </main>
  );
}
