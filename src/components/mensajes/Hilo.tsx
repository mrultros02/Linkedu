import Link from "next/link";

import { ActualizacionAutomatica } from "@/components/mensajes/ActualizacionAutomatica";
import { FormularioMensaje } from "@/components/mensajes/FormularioMensaje";
import { Avatar } from "@/components/ui/Avatar";
import { DistintivoVerificado } from "@/components/ui/DistintivoVerificado";
import { EtiquetaSector } from "@/components/ui/EtiquetaSector";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { fechaRelativa } from "@/lib/fecha-relativa";
import type { Conversacion } from "@/server/queries/mensajes";

// Un hilo: cabecera con quién es, los mensajes y el campo para responder.
// Los míos van a la derecha con fondo de marca; los suyos a la izquierda en
// gris. Además de la posición y el color, cada mensaje dice quién lo escribe
// para el lector de pantalla: el color nunca es el único portador.
export function Hilo({ conversacion }: { conversacion: Conversacion }) {
  const { interlocutor, mensajes } = conversacion;

  return (
    <div className="space-y-6">
      <Tarjeta className="flex items-center gap-3">
        <Avatar
          nombre={interlocutor.nombre}
          foto={interlocutor.foto}
          sector={interlocutor.sectorCodigo}
          tipo={interlocutor.tipoCuenta === "EMPRESA" ? "empresa" : "persona"}
        />
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-1.5 font-display text-lg font-semibold text-slate-900">
            {interlocutor.rutaPerfil ? (
              <Link href={interlocutor.rutaPerfil} className="hover:underline">
                {interlocutor.nombre}
              </Link>
            ) : (
              interlocutor.nombre
            )}
            {interlocutor.verificada ? <DistintivoVerificado /> : null}
          </h2>
          {interlocutor.sectorCodigo ? <EtiquetaSector codigo={interlocutor.sectorCodigo} /> : null}
        </div>
      </Tarjeta>

      <Tarjeta className="space-y-3">
        <h3 className="sr-only">Mensajes</h3>
        {mensajes.length === 0 ? (
          <p className="text-slate-600">
            Todavía no hay mensajes. Escribe el primero: cuéntale qué buscas o por qué le escribes.
          </p>
        ) : (
          <ol className="space-y-3">
            {mensajes.map((mensaje) => (
              <li key={mensaje.id} className={mensaje.mio ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 ${
                    mensaje.mio ? "bg-brand-50 text-slate-900" : "bg-slate-100 text-slate-900"
                  }`}
                >
                  <p className="text-xs font-medium text-slate-600">
                    {mensaje.mio ? "Tú" : interlocutor.nombre} · {fechaRelativa(mensaje.creadoEn)}
                  </p>
                  <p className="whitespace-pre-wrap text-slate-900">{mensaje.contenido}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </Tarjeta>

      <Tarjeta>
        <FormularioMensaje conversacionId={conversacion.id} />
      </Tarjeta>

      <ActualizacionAutomatica />
    </div>
  );
}
