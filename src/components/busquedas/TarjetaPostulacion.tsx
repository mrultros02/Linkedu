import Link from "next/link";

import { BotonEscribir } from "@/components/mensajes/BotonEscribir";
import { Avatar } from "@/components/ui/Avatar";
import { BotonEnlace } from "@/components/ui/Boton";
import { EtiquetaSector } from "@/components/ui/EtiquetaSector";
import { IndicadorEncaje } from "@/components/ui/IndicadorEncaje";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { fechaRelativa } from "@/lib/fecha-relativa";
import type { Visitante } from "@/server/auth/session";
import type { EstadoContacto } from "@/server/mensajeria/contacto";
import type { PostulacionDetalle } from "@/server/queries/postulaciones";

// Una persona que se ha postulado. El encaje va en tercera persona ("encaja
// al 80 %, le falta Terraform"): quien mira es la empresa.
//
// Quien se postula a una búsqueda puede recibir mensajes de esa empresa sin
// más requisitos (docs/producto.md), y esas conversaciones no gastan el cupo
// mensual: por eso aquí el permiso se da por hecho y lo único que cambia es
// si ya se había hablado con esa persona.

const ESTADOS: Record<string, { texto: string; clases: string } | null> = {
  // ENVIADA no se pinta: al abrir esta pantalla pasan todas a VISTA, así que
  // marcar "nueva" duraría un refresco y engañaría más que ayudar.
  ENVIADA: null,
  VISTA: null,
  ACEPTADA: { texto: "Aceptada", clases: "bg-success-50 text-success-700" },
  RECHAZADA: { texto: "Rechazada", clases: "bg-slate-100 text-slate-600" },
};

export function TarjetaPostulacion({
  postulacion,
  visitante,
}: {
  postulacion: PostulacionDetalle;
  visitante: Visitante;
}) {
  const { profesional } = postulacion;
  const ruta = `/perfil/${profesional.id}`;
  const estado = ESTADOS[postulacion.estado];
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
                {estado.texto}
              </span>
            ) : null}
            <span className="text-xs text-slate-600">
              Se postuló {fechaRelativa(postulacion.creadoEn)}
            </span>
          </div>
        </div>
      </div>

      {postulacion.mensaje ? (
        <p className="whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
          {postulacion.mensaje}
        </p>
      ) : null}

      <IndicadorEncaje encaje={postulacion.encaje} variante="expandido" voz="tercera" />

      <div className="flex flex-wrap justify-end gap-2">
        <BotonEnlace href={ruta} variante="secundario">
          Ver perfil
        </BotonEnlace>
        <BotonEscribir
          visitante={visitante}
          destinatarioUserId={profesional.userId}
          estado={contacto}
        />
      </div>
    </Tarjeta>
  );
}
