"use client";

// Trozo de cliente del hilo: necesita vaciar el campo tras enviar y mostrar el
// error de validación sin recargar. El resto de la mensajería es Server
// Components (skill convenciones-nextjs).
import { useActionState, useEffect, useRef } from "react";

import { Boton } from "@/components/ui/Boton";
import { ESTADO_ENVIAR_INICIAL } from "@/schemas/mensajes";
import { enviarMensaje } from "@/server/actions/mensajes";

export function FormularioMensaje({ conversacionId }: { conversacionId: string }) {
  const [estado, accion, pendiente] = useActionState(enviarMensaje, ESTADO_ENVIAR_INICIAL);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (estado.ok) formRef.current?.reset();
  }, [estado]);

  return (
    <form ref={formRef} action={accion} className="space-y-3">
      <input type="hidden" name="conversacionId" value={conversacionId} />
      <label htmlFor="mensaje-contenido" className="sr-only">
        Escribe tu mensaje
      </label>
      <textarea
        id="mensaje-contenido"
        name="contenido"
        required
        rows={3}
        maxLength={2000}
        placeholder="Escribe tu mensaje…"
        aria-describedby={estado.error ? "mensaje-error" : undefined}
        className="w-full resize-none rounded-lg border border-slate-300 bg-white p-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/30"
      />
      {estado.error ? (
        <p id="mensaje-error" className="text-sm text-error-700">
          {estado.error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Boton type="submit" disabled={pendiente}>
          {pendiente ? "Enviando…" : "Enviar"}
        </Boton>
      </div>
    </form>
  );
}
