// Estado de carga de la PORTADA, y solo de la portada: vive dentro del grupo
// de rutas (portada) a propósito. Si estuviera en la raíz de (app), su frontera
// de Suspense haría que Next enviara la cabecera HTTP antes de que la página
// pudiera decir "no encontrado", y /perfil/inexistente respondería 200 en vez
// de 404. Además dibujaría tres columnas al cargar un perfil, que no las tiene.
function Esqueleto({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-slate-100 ${className}`} />;
}

export default function Cargando() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-6 min-[1180px]:grid-cols-[240px_minmax(0,1fr)_300px]">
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
      <div className="hidden min-[1180px]:block">
        <Esqueleto className="h-64" />
      </div>
    </main>
  );
}
