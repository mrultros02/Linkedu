// Contenedor estándar: nivel 1 de la escala de superficies de la guía visual
// (blanco + borde suave + `shadow-card`). El borde solo no basta para
// separarla del fondo cuando los dos son casi blancos; la sombra se suma al
// borde, no lo sustituye. Radio generoso para no parecer un panel de
// administración. docs/guia-visual.md, secciones 2 y 6.
export function Tarjeta({
  className = "",
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-6 ${className}`}
      {...props}
    />
  );
}
