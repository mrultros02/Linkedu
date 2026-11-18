import Link from "next/link";

// Paginación compartida por el feed y la búsqueda (20 por página). Cada
// pantalla pasa su propio `href`, porque lo que hay que conservar al cambiar
// de página no es lo mismo: el feed arrastra el sector, la búsqueda arrastra
// además el texto, las habilidades exigidas y el encaje mínimo.
// Objetivo táctil de 44px (docs/guia-visual.md): paginar es de lo que más se
// hace con el pulgar, y un enlace de texto suelto se queda en 20px de alto.
const ENLACE =
  "inline-flex min-h-11 items-center text-sm font-medium text-brand-700 hover:underline";

export function Paginacion({
  pagina,
  totalPaginas,
  href,
  etiqueta,
}: {
  pagina: number;
  totalPaginas: number;
  href: (numero: number) => string;
  etiqueta: string;
}) {
  if (totalPaginas <= 1) return null;

  return (
    <nav aria-label={etiqueta} className="flex items-center justify-between pt-2">
      {pagina > 1 ? (
        <Link href={href(pagina - 1)} className={ENLACE}>
          ← Anterior
        </Link>
      ) : (
        <span />
      )}
      <p className="text-sm text-slate-500">
        Página {pagina} de {totalPaginas}
      </p>
      {pagina < totalPaginas ? (
        <Link href={href(pagina + 1)} className={ENLACE}>
          Siguiente →
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
