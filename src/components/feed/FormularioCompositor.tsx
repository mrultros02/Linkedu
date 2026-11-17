"use client";

// Único trozo de cliente del compositor: necesita mostrar el error de validación
// y vaciar el formulario después de publicar. El resto de la portada es
// Server Components (docs/convenciones-nextjs).
import { useActionState, useEffect, useRef } from "react";

import { Boton } from "@/components/ui/Boton";
import { crearPublicacion } from "@/server/actions/publicaciones";
import { ESTADO_PUBLICAR_INICIAL } from "@/schemas/publicaciones";

export function FormularioCompositor() {
  const [estado, accion, pendiente] = useActionState(crearPublicacion, ESTADO_PUBLICAR_INICIAL);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (estado.ok) formRef.current?.reset();
  }, [estado]);

  return (
    <form ref={formRef} action={accion} className="space-y-3">
      <label htmlFor="compositor-contenido" className="sr-only">
        ¿Qué quieres compartir?
      </label>
      <textarea
        id="compositor-contenido"
        name="contenido"
        required
        rows={3}
        maxLength={2000}
        placeholder="Comparte una novedad, un aprendizaje o una reflexión con tu red de formación..."
        aria-describedby={estado.error ? "compositor-error" : undefined}
        className="w-full resize-none rounded-lg border border-slate-300 bg-white p-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/30"
      />
      <label htmlFor="compositor-imagen" className="sr-only">
        URL de una imagen (opcional)
      </label>
      <input
        id="compositor-imagen"
        name="imagenUrl"
        type="url"
        placeholder="URL de una imagen (opcional)"
        className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/30"
      />
      {estado.error ? (
        <p id="compositor-error" className="text-sm text-error-700">
          {estado.error}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Boton type="submit" disabled={pendiente}>
          {pendiente ? "Publicando…" : "Publicar"}
        </Boton>
      </div>
    </form>
  );
}
