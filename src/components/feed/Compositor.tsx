import { AccionConCuenta } from "@/components/AccionConCuenta";
import { FormularioCompositor } from "@/components/feed/FormularioCompositor";
import { Tarjeta } from "@/components/ui/Tarjeta";
import type { Visitante } from "@/server/auth/session";

// Cuadro "¿Qué quieres compartir?" (docs/producto.md). Se le muestra también
// al invitado: al pulsarlo le invita a crear cuenta.
export function Compositor({ visitante }: { visitante: Visitante }) {
  return (
    <Tarjeta id="compositor" className="space-y-3">
      <h2 className="font-display text-lg font-semibold text-slate-900">¿Qué quieres compartir?</h2>
      {visitante.tipo === "usuario" ? (
        <FormularioCompositor />
      ) : (
        <div className="space-y-3">
          <textarea
            disabled
            rows={2}
            aria-hidden
            placeholder="Comparte una novedad con tu red de formación..."
            className="w-full resize-none rounded-lg border border-slate-200 bg-slate-100 p-3 text-base text-slate-400"
          />
          <div className="flex justify-end">
            <AccionConCuenta visitante={visitante} motivo="publicar" etiquetaInvitado="Crear cuenta para publicar">
              <span />
            </AccionConCuenta>
          </div>
        </div>
      )}
    </Tarjeta>
  );
}
