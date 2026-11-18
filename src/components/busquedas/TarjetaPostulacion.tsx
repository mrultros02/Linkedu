import Link from "next/link";

import { BotonEscribir } from "@/components/mensajes/BotonEscribir";
import { Avatar } from "@/components/ui/Avatar";
import { Boton, BotonEnlace } from "@/components/ui/Boton";
import { EtiquetaSector } from "@/components/ui/EtiquetaSector";
import { IndicadorEncaje } from "@/components/ui/IndicadorEncaje";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { textoEstadoPostulacion } from "@/lib/estado-postulacion";
import { fechaRelativa } from "@/lib/fecha-relativa";
import type { Visitante } from "@/server/auth/session";
import type { EstadoContacto } from "@/server/mensajeria/contacto";
import { responderPostulacion } from "@/server/actions/postulaciones";
import type { PostulacionDetalle } from "@/server/queries/postulaciones";

// Una persona que se ha postulado. El encaje va en tercera persona ("encaja
// al 80 %, le falta Terraform"): quien mira es la empresa.
//
// Quien se postula a una búsqueda puede recibir mensajes de esa empresa sin
// más requisitos (docs/producto.md), y esas conversaciones no gastan el cupo
// mensual: por eso aquí el permiso se da por hecho y lo único que cambia es
// si ya se había hablado con esa persona.

/** ¿La empresa ya ha decidido sobre esta postulación? */
function decidido(estado: string): boolean {
  return estado === "ACEPTADA" || estado === "RECHAZADA";
}

/** Botón de decisión. Sin JavaScript: un formulario por acción. */
function Decision({
  postulacionId,
  decision,
  children,
  variante = "secundario",
}: {
  postulacionId: string;
  decision: "ACEPTADA" | "RECHAZADA" | "VISTA";
  children: React.ReactNode;
  variante?: "primario" | "secundario";
}) {
  return (
    <form action={responderPostulacion}>
      <input type="hidden" name="postulacionId" value={postulacionId} />
      <input type="hidden" name="decision" value={decision} />
      <Boton type="submit" variante={variante}>
        {children}
      </Boton>
    </form>
  );
}

export function TarjetaPostulacion({
  postulacion,
  visitante,
}: {
  postulacion: PostulacionDetalle;
  visitante: Visitante;
}) {
  const { profesional } = postulacion;
  const ruta = `/perfil/${profesional.id}`;
  // ENVIADA y VISTA no se pintan aquí: al abrir esta pantalla todas pasan a
  // VISTA, así que la etiqueta no distinguiría nada. Lo que importa a la
  // empresa es si YA decidió sobre esta persona.
  const estado = decidido(postulacion.estado) ? textoEstadoPostulacion(postulacion.estado) : null;
  const decidida = decidido(postulacion.estado);
  const contacto: EstadoContacto = {
    puedeEscribir: true,
    motivo: null,
    conversacionExistente: postulacion.conversacionId,
  };

  return (
    <Tarjeta className="space-y-3" data-postulacion={postulacion.id}>
      <div className="flex items-start gap-3">
        <Avatar nombre={profesional.nombre} foto={profesional.foto} sector={profesional.sector.codigo} />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-semibold text-slate-900">
            <Link href={ruta} className="hover:underline">
              {profesional.nombre}
            </Link>
          </h3>
          <p className="text-sm text-slate-600">{profesional.titular}</p>
          <div className="flex flex-wrap items-center gap-2 pt-1.5">
            <EtiquetaSector codigo={profesional.sector.codigo} nombre={profesional.sector.nombre} />
            {estado ? (
              <span className={`${estado.clases} rounded-full px-2 py-0.5 text-xs font-medium`}>
                {estado.empresa}
              </span>
            ) : null}
            <span className="text-xs text-slate-600">
              Se postuló {fechaRelativa(postulacion.creadoEn)}
            </span>
          </div>
        </div>
      </div>

      {postulacion.mensaje ? (
        <p className="whitespace-pre-wrap rounded-xl bg-slate-100 p-3 text-sm text-slate-700">
          {postulacion.mensaje}
        </p>
      ) : null}

      <IndicadorEncaje encaje={postulacion.encaje} variante="expandido" voz="tercera" />

      <div className="flex flex-wrap items-center justify-end gap-2">
        <BotonEnlace href={ruta} variante="secundario">
          Ver perfil
        </BotonEnlace>
        <BotonEscribir
          visitante={visitante}
          destinatarioUserId={profesional.userId}
          estado={contacto}
        />
        {decidida ? (
          <Decision postulacionId={postulacion.id} decision="VISTA">
            Deshacer
          </Decision>
        ) : (
          <>
            <Decision postulacionId={postulacion.id} decision="RECHAZADA">
              Descartar
            </Decision>
            <Decision postulacionId={postulacion.id} decision="ACEPTADA" variante="primario">
              Aceptar
            </Decision>
          </>
        )}
      </div>
    </Tarjeta>
  );
}
