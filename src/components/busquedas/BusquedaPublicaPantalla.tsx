import Link from "next/link";

import { AccionConCuenta } from "@/components/AccionConCuenta";
import { Avatar } from "@/components/ui/Avatar";
import { Boton } from "@/components/ui/Boton";
import { DistintivoVerificado } from "@/components/ui/DistintivoVerificado";
import { EtiquetaSector } from "@/components/ui/EtiquetaSector";
import { IndicadorEncaje } from "@/components/ui/IndicadorEncaje";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { encajeDestacado } from "@/lib/encaje";
import { textoEstadoPostulacion } from "@/lib/estado-postulacion";
import { fechaRelativa } from "@/lib/fecha-relativa";
import { nombreModalidad } from "@/lib/modalidades";
import { postularse } from "@/server/actions/busquedas";
import type { Visitante } from "@/server/auth/session";
import type { BusquedaPublica } from "@/server/queries/postulaciones";

// Una búsqueda abierta vista por quien no la publicó: qué pide, quién la
// publica y el encaje de quien mira, con el botón de postularse.
// Misma tarjeta verde con franja de acento que en el feed, para que se
// reconozca como lo mismo al llegar desde allí o desde el perfil de la empresa.
function Postular({
  busqueda,
  visitante,
}: {
  busqueda: BusquedaPublica;
  visitante: Visitante;
}) {
  if (busqueda.estado !== "ABIERTA") {
    return <p className="text-sm text-slate-600">Esta búsqueda ya está cerrada.</p>;
  }

  // Una empresa no se postula a una búsqueda.
  if (visitante.tipo === "usuario" && visitante.usuario.tipoCuenta === "EMPRESA") return null;

  if (busqueda.miPostulacion) {
    const estado = textoEstadoPostulacion(busqueda.miPostulacion.estado);
    return (
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-medium text-slate-700">Te has postulado.</span>
        {estado ? (
          <span className={`${estado.clases} rounded-full px-2 py-0.5 text-xs font-medium`}>
            {estado.profesional}
          </span>
        ) : null}
        <Link href="/mis-postulaciones" className="font-medium text-brand-700 hover:underline">
          Mis postulaciones
        </Link>
      </p>
    );
  }

  return (
    <AccionConCuenta
      visitante={visitante}
      motivo="postularme"
      etiquetaInvitado="Crear cuenta para postularme"
      variante="boton"
    >
      <form action={postularse}>
        <input type="hidden" name="busquedaId" value={busqueda.id} />
        <Boton type="submit">Postularme</Boton>
      </form>
    </AccionConCuenta>
  );
}

export function BusquedaPublicaPantalla({
  busqueda,
  visitante,
}: {
  busqueda: BusquedaPublica;
  visitante: Visitante;
}) {
  // El mismo criterio que la tarjeta del feed, y por el mismo motivo: si aquí
  // el verde fuera siempre, una tarjeta blanca abriría una pantalla verde y el
  // color dejaría de querer decir "esto encaja contigo". Cerrada, tampoco:
  // el verde invita a postularse y a esta ya no se puede.
  const fondoDeEncaje = busqueda.estado === "ABIERTA" && encajeDestacado(busqueda.encaje);

  return (
    <div className="space-y-6">
      <Tarjeta
        className={`space-y-4 border-l-4 border-l-brand-600 ${
          fondoDeEncaje ? "bg-brand-50" : "bg-white"
        }`}
      >
        <div className="flex items-start gap-3">
          <Avatar
            nombre={busqueda.empresa.nombre}
            foto={busqueda.empresa.foto}
            sector={busqueda.sector.codigo}
            tipo="empresa"
          />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 font-display font-semibold text-slate-900">
              <Link href={`/empresa/${busqueda.empresa.id}`} className="hover:underline">
                {busqueda.empresa.nombre}
              </Link>
              {busqueda.empresa.verificada ? <DistintivoVerificado /> : null}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <EtiquetaSector codigo={busqueda.sector.codigo} nombre={busqueda.sector.nombre} />
              {busqueda.modalidad ? (
                <span className="text-xs font-medium uppercase tracking-wide text-slate-600">
                  {nombreModalidad(busqueda.modalidad)}
                </span>
              ) : null}
              <span className="text-xs text-slate-600">
                Publicada {fechaRelativa(busqueda.creadoEn)}
              </span>
              {busqueda.estado !== "ABIERTA" ? (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                  Cerrada
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <p className="whitespace-pre-wrap text-slate-700">{busqueda.descripcion}</p>

        {busqueda.habilidades.length > 0 ? (
          <div className="space-y-1.5">
            <h2 className="text-sm font-medium text-slate-700">
              {busqueda.habilidades.length === 1
                ? "Habilidad exigida"
                : `Habilidades exigidas (${busqueda.habilidades.length})`}
            </h2>
            <ul className="flex flex-wrap gap-2">
              {busqueda.habilidades.map((habilidad) => (
                <li
                  key={habilidad.id}
                  className={`rounded-full border bg-white px-3 py-1 font-mono text-sm text-slate-700 ${
                    fondoDeEncaje ? "border-brand-600/20" : "border-slate-200"
                  }`}
                >
                  {habilidad.nombre}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {busqueda.encaje ? (
          <IndicadorEncaje
            encaje={busqueda.encaje}
            variante="expandido"
            sobreFondoDeMarca={fondoDeEncaje}
          />
        ) : null}

        <div className={`border-t pt-3 ${fondoDeEncaje ? "border-brand-600/20" : "border-slate-100"}`}>
          <Postular busqueda={busqueda} visitante={visitante} />
        </div>
      </Tarjeta>
    </div>
  );
}
