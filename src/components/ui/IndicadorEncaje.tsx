import { IconoAviso, IconoCheck } from "@/components/ui/Iconos";
import type { Encaje } from "@/lib/encaje";

// Indicador de encaje (docs/guia-visual.md, sección 6): nunca solo color,
// siempre número + barra + lista textual de lo que coincide y lo que falta.
// Un solo matiz (verde marca), nunca semáforo: no competiría con el granate de
// Ciberseguridad ni con los colores de estado.

/**
 * La barra con su porcentaje. Es el único sitio donde se dibuja: la usan el
 * indicador del feed y la columna de sugerencias, para que no haya dos barras
 * distintas que puedan separarse con el tiempo.
 */
export function BarraEncaje({
  porcentaje,
  tamano = "normal",
}: {
  porcentaje: number;
  tamano?: "normal" | "fino";
}) {
  const alto = tamano === "fino" ? "h-1.5" : "h-2";

  return (
    <div className="flex items-center gap-2" aria-label={`Encaje: ${porcentaje} por ciento`}>
      <span className="font-mono text-sm font-medium text-slate-900">{porcentaje}%</span>
      <span className={`${alto} flex-1 overflow-hidden rounded-full bg-slate-200`} aria-hidden>
        <span
          className={`${alto} block rounded-full bg-brand-600`}
          style={{ width: `${porcentaje}%` }}
        />
      </span>
    </div>
  );
}

/**
 * A quién se le habla. En el feed el encaje es el del propio lector ("encajas
 * al 80 %, te falta Terraform"); en la búsqueda, quien mira es la empresa y el
 * encaje es de otra persona ("encaja al 80 %, le falta Terraform"). Es el
 * mismo cálculo y el mismo componente: solo cambia la voz del texto.
 */
export type VozEncaje = "segunda" | "tercera";

const TEXTOS: Record<VozEncaje, { titulo: (p: number) => string; falta: string; faltan: string }> = {
  segunda: { titulo: (p) => `Encajas al ${p} %`, falta: "Te falta", faltan: "Te faltan" },
  tercera: { titulo: (p) => `Encaja al ${p} %`, falta: "Le falta", faltan: "Le faltan" },
};

export function IndicadorEncaje({
  encaje,
  variante = "compacto",
  voz = "segunda",
  sobreFondoDeMarca = false,
}: {
  encaje: Encaje;
  variante?: "compacto" | "expandido";
  voz?: VozEncaje;
  /**
   * Dentro de una tarjeta de búsqueda abierta, que ya es verde suave, el
   * recuadro se pinta en blanco: sobre `bg-brand-50` el mismo `bg-brand-50`
   * no se vería, y el encaje es justo lo que hay que leer de esa tarjeta.
   */
  sobreFondoDeMarca?: boolean;
}) {
  if (encaje.porcentaje === null) return null;

  if (variante === "compacto") {
    return <BarraEncaje porcentaje={encaje.porcentaje} />;
  }

  const textos = TEXTOS[voz];

  return (
    <div
      className={`space-y-2 rounded-xl border border-brand-600/20 p-3 ${
        sobreFondoDeMarca ? "bg-white" : "bg-brand-50"
      }`}
    >
      <p className="font-display text-lg font-semibold text-slate-900">
        {textos.titulo(encaje.porcentaje)}
      </p>

      <BarraEncaje porcentaje={encaje.porcentaje} />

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
            {encaje.faltan.length === 1 ? textos.falta : textos.faltan}:{" "}
            {encaje.faltan.map((h) => h.nombre).join(", ")}
          </span>
        </p>
      ) : null}
    </div>
  );
}
