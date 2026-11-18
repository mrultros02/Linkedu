// Estado de carga de la PORTADA, y solo de la portada: vive dentro del grupo
// de rutas (portada) a propósito. Si estuviera en la raíz de (app), su frontera
// de Suspense haría que Next enviara la cabecera HTTP antes de que la página
// pudiera decir "no encontrado", y /perfil/inexistente respondería 200 en vez
// de 404. Además dibujaría columnas al cargar un perfil, que no las tiene.
function Esqueleto({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-slate-100 ${className}`} />;
}

export default function Cargando() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-6">
      <span className="sr-only" role="status">
        Cargando…
      </span>
      <div className="space-y-4">
        <Esqueleto className="h-32" />
        <Esqueleto className="h-48" />
        <Esqueleto className="h-48" />
        <Esqueleto className="h-48" />
      </div>
      <div className="hidden space-y-4 lg:block">
        <Esqueleto className="h-56" />
        <Esqueleto className="h-64" />
      </div>
    </main>
  );
}
