// Estado de carga de la portada y las demás pantallas de la aplicación
// (docs/producto.md, "Muestra siempre estados de carga, vacío y error").
// Next lo muestra mientras se resuelven las lecturas de la página.
function Esqueleto({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-slate-100 ${className}`} />;
}

export default function Cargando() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-6 xl:grid-cols-[240px_minmax(0,1fr)_300px]">
      <span className="sr-only" role="status">
        Cargando…
      </span>
      <div className="hidden lg:block">
        <Esqueleto className="h-48" />
      </div>
      <div className="space-y-4">
        <Esqueleto className="h-32" />
        <Esqueleto className="h-48" />
        <Esqueleto className="h-48" />
        <Esqueleto className="h-48" />
      </div>
      <div className="hidden xl:block">
        <Esqueleto className="h-64" />
      </div>
    </main>
  );
}
