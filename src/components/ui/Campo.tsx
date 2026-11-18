// Campo de formulario con etiqueta y error. El error se anuncia con
// aria-describedby, no solo con color rojo (docs/guia-visual.md, accesibilidad 7).
type Props = React.ComponentProps<"input"> & {
  etiqueta: string;
  error?: string;
  ayuda?: string;
};

export function Campo({ etiqueta, error, ayuda, id, className = "", ...props }: Props) {
  const idCampo = id ?? props.name;
  const idError = error ? `${idCampo}-error` : undefined;
  const idAyuda = ayuda ? `${idCampo}-ayuda` : undefined;
  const descrito = [idAyuda, idError].filter(Boolean).join(" ") || undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={idCampo} className="block text-sm font-medium text-slate-700">
        {etiqueta}
      </label>

      {ayuda ? (
        <p id={idAyuda} className="text-xs text-slate-500">
          {ayuda}
        </p>
      ) : null}

      <input
        id={idCampo}
        aria-invalid={error ? true : undefined}
        aria-describedby={descrito}
        // text-base evita que el móvil haga zoom al enfocar el campo.
        // shadow-inner: un campo no es una tarjeta ni el fondo de la página,
        // es una ranura donde se escribe (guía visual, nivel 1h).
        className={`w-full rounded-lg border bg-white px-3 py-2 text-base text-slate-900 shadow-inner placeholder:text-slate-400 ${
          error ? "border-error-700" : "border-slate-300"
        } ${className}`}
        {...props}
      />

      {error ? (
        <p id={idError} className="text-sm text-error-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
