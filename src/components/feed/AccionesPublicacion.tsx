import { AccionConCuenta } from "@/components/AccionConCuenta";
import { IconoComentario, IconoCorazon } from "@/components/ui/Iconos";
import type { PublicacionFeed } from "@/server/queries/feed";
import type { Visitante } from "@/server/auth/session";
import { darMeGusta, comentarPublicacion } from "@/server/actions/publicaciones";

// Pie de la tarjeta: me gusta y comentarios. Para quien tiene cuenta son
// formularios normales (funcionan sin JavaScript); para el invitado, invitan a
// crear cuenta (docs/producto.md).
export function AccionesPublicacion({ publicacion, visitante }: { publicacion: PublicacionFeed; visitante: Visitante }) {
  const puedeActuar = visitante.tipo === "usuario";

  return (
    <div className="space-y-3 border-t border-slate-100 pt-3">
      <div className="flex items-center gap-4">
        {puedeActuar ? (
          <form action={darMeGusta}>
            <input type="hidden" name="publicacionId" value={publicacion.id} />
            <button
              type="submit"
              aria-pressed={publicacion.meGustaDelVisitante}
              className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 ${
                publicacion.meGustaDelVisitante ? "text-brand-700" : "text-slate-600"
              }`}
            >
              <IconoCorazon relleno={publicacion.meGustaDelVisitante} />
              {publicacion.totalMeGusta}
              <span className="sr-only">
                {publicacion.meGustaDelVisitante ? "Quitar me gusta" : "Me gusta"}
              </span>
            </button>
          </form>
        ) : (
          <AccionConCuenta
            visitante={visitante}
            motivo="me-gusta"
            etiquetaInvitado={`Me gusta (${publicacion.totalMeGusta})`}
          >
            <span />
          </AccionConCuenta>
        )}

        <span className="inline-flex items-center gap-1.5 text-sm text-slate-600">
          <IconoComentario />
          {publicacion.totalComentarios}
        </span>
      </div>

      {publicacion.comentarios.length > 0 ? (
        <ul className="space-y-1.5">
          {publicacion.comentarios.map((comentario) => (
            <li key={comentario.id} className="text-sm text-slate-700">
              <span className="font-medium text-slate-900">{comentario.autorNombre}</span> {comentario.contenido}
            </li>
          ))}
        </ul>
      ) : null}

      {puedeActuar ? (
        <form action={comentarPublicacion} className="flex items-center gap-2">
          <input type="hidden" name="publicacionId" value={publicacion.id} />
          <label htmlFor={`comentario-${publicacion.id}`} className="sr-only">
            Escribe un comentario
          </label>
          <input
            id={`comentario-${publicacion.id}`}
            name="contenido"
            type="text"
            required
            maxLength={500}
            placeholder="Escribe un comentario..."
            className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/30"
          />
          <button
            type="submit"
            className="min-h-11 min-w-11 shrink-0 rounded-lg px-2 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-50"
          >
            Comentar
          </button>
        </form>
      ) : (
        <AccionConCuenta visitante={visitante} motivo="comentar" etiquetaInvitado="Comentar">
          <span />
        </AccionConCuenta>
      )}
    </div>
  );
}
