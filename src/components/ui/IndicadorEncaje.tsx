import type { Encaje } from "@/lib/encaje";
import { IconoAviso, IconoCheck } from "@/components/ui/Iconos";

// Indicador de encaje (docs/guia-visual.md, sección 6): nunca solo color,
// siempre número + barra + lista textual de lo que coincide y lo que falta.
// Un solo matiz (verde marca), nunca semáforo: no compite con el granate de
// Ciberseguridad ni con los estados de estado (éxito/aviso/error).
export function IndicadorEncaje({ encaje, variante = "compacto" }: { encaje: Encaje; variante?: "compacto" | "expandido" }) {
  if (encaje.porcentaje === null) return null;

  if (variante === "compacto") {
    return (
      <div className="flex items-center gap-2" aria-label={`Encaje: ${encaje.porcentaje} por ciento`}>
        <span className="font-mono text-sm font-medium text-slate-900">{encaje.porcentaje}%</span>
        <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
          <span
            className="block h-2 rounded-full bg-brand-600"
            style={{ width: `${encaje.porcentaje}%` }}
          />
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-2 rounded-xl bg-slate-50 p-3">
      <div className="flex items-center gap-2">
        <span className="font-display text-lg font-semibold text-slate-900">Encajas al {encaje.porcentaje} %</span>
      </div>
      <span className="block h-2 overflow-hidden rounded-full bg-slate-200" aria-hidden>
        <span className="block h-2 rounded-full bg-brand-600" style={{ width: `${encaje.porcentaje}%` }} />
      </span>
      {encaje.coinciden.length > 0 ? (
        <p className="flex items-start gap-1.5 text-sm text-success-700">
          <IconoCheck className="mt-0.5 size-4 shrink-0" />
          <span>Coincide: {encaje.coinciden.map((h) => h.nombre).join(", ")}</span>
        </p>
      ) : null}
      {encaje.faltan.length > 0 ? (
        <p className="flex items-start gap-1.5 text-sm text-warning-700">
          <IconoAviso className="mt-0.5 size-4 shrink-0" />
          <span>
            {encaje.faltan.length === 1 ? "Te falta" : "Te faltan"}:{" "}
            {encaje.faltan.map((h) => h.nombre).join(", ")}
          </span>
        </p>
      ) : null}
    </div>
  );
}
