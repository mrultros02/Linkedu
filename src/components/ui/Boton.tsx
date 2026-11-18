import Link from "next/link";

// Botones de la guía visual. `font-display` en los destacados.
// Solo el primario lleva sombra propia: si la llevaran todos, dejaría de
// servir para distinguir cuál es la acción principal de la pantalla.
const VARIANTES = {
  primario: "bg-brand-700 text-white shadow-card hover:bg-brand-800 hover:shadow-card-hover",
  secundario: "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50",
  destructivo: "bg-white text-error-700 border border-error-700/20 hover:bg-error-50",
} as const;

const BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-display font-semibold transition-colors disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200";

type Variante = keyof typeof VARIANTES;

type PropsBoton = React.ComponentProps<"button"> & { variante?: Variante };

export function Boton({ variante = "primario", className = "", ...props }: PropsBoton) {
  return <button className={`${BASE} ${VARIANTES[variante]} ${className}`} {...props} />;
}

type PropsEnlace = React.ComponentProps<typeof Link> & { variante?: Variante };

/** Mismo aspecto que un botón, pero navega. */
export function BotonEnlace({ variante = "primario", className = "", ...props }: PropsEnlace) {
  return <Link className={`${BASE} ${VARIANTES[variante]} ${className}`} {...props} />;
}
