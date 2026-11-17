// Contenedor estándar: borde suave en vez de sombra pesada, radio generoso
// para no parecer un panel de administración. docs/guia-visual.md
export function Tarjeta({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 ${className}`}
      {...props}
    />
  );
}
