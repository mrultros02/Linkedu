// Estado de carga de la búsqueda. La consulta trae perfiles y calcula el
// encaje de cada uno, así que con la base de datos fría se nota: mejor un
// esqueleto con la forma de la pantalla que una pantalla en blanco.
// Vive dentro de /buscar, no en la raíz de (app): ver el comentario de
// (portada)/loading.tsx, que explica por qué una frontera de Suspense ahí
// arriba rompería el 404 de los perfiles.
function Esqueleto({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-slate-100 ${className}`} />;
}

export default function Cargando() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:grid lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start lg:gap-6">
      <span className="sr-only" role="status">
        Buscando…
      </span>
      <div className="lg:col-span-2">
        <Esqueleto className="h-9 w-64" />
      </div>
      <div className="mt-4">
        <Esqueleto className="h-80" />
      </div>
      <div className="mt-6 space-y-4 lg:mt-4">
        <Esqueleto className="h-40" />
        <Esqueleto className="h-40" />
        <Esqueleto className="h-40" />
      </div>
    </main>
  );
}
