import Link from "next/link";

import { Avatar } from "@/components/ui/Avatar";
import { DistintivoVerificado } from "@/components/ui/DistintivoVerificado";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { fechaRelativa } from "@/lib/fecha-relativa";
import type { ResumenConversacion } from "@/server/queries/mensajes";

// Lista de conversaciones. Lo sin leer se marca con número + negrita, no solo
// con un punto de color (docs/guia-visual.md: el color nunca va solo).
export function ListaConversaciones({ conversaciones }: { conversaciones: ResumenConversacion[] }) {
  if (conversaciones.length === 0) {
    return (
      <Tarjeta>
        <p className="text-slate-600">
          Todavía no tienes conversaciones. Abre el perfil de un formador o de una empresa y pulsa
          «Escribir» para empezar una.
        </p>
      </Tarjeta>
    );
  }

  return (
    <ul className="space-y-3">
      {conversaciones.map((conversacion) => (
        <li key={conversacion.id}>
          <Link
            href={`/mensajes/${conversacion.id}`}
            className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card transition-shadow duration-200 hover:shadow-card-hover hover:bg-slate-50"
          >
            <Avatar
              nombre={conversacion.interlocutor.nombre}
              foto={conversacion.interlocutor.foto}
              sector={conversacion.interlocutor.sectorCodigo}
              tipo={conversacion.interlocutor.tipoCuenta === "EMPRESA" ? "empresa" : "persona"}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className="flex items-center gap-1.5 truncate font-display font-semibold text-slate-900">
                  {conversacion.interlocutor.nombre}
                  {conversacion.interlocutor.verificada ? <DistintivoVerificado /> : null}
                </p>
                {conversacion.ultimoMensaje ? (
                  <span className="shrink-0 text-xs text-slate-600">
                    {fechaRelativa(conversacion.ultimoMensaje.creadoEn)}
                  </span>
                ) : null}
              </div>
              <p
                className={`truncate text-sm ${
                  conversacion.sinLeer > 0 ? "font-medium text-slate-900" : "text-slate-600"
                }`}
              >
                {conversacion.ultimoMensaje
                  ? `${conversacion.ultimoMensaje.mio ? "Tú: " : ""}${conversacion.ultimoMensaje.contenido}`
                  : "Sin mensajes todavía"}
              </p>
            </div>
            {conversacion.sinLeer > 0 ? (
              <span className="shrink-0 rounded-full bg-brand-700 px-2 py-0.5 text-xs font-semibold text-white">
                {conversacion.sinLeer}
                <span className="sr-only"> mensajes sin leer</span>
              </span>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}
