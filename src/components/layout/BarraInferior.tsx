import Link from "next/link";

// Barra inferior en móvil (docs/guia-visual.md, sección 7): patrón de app
// social. Solo los destinos que ya existen como pantallas: Inicio (/) y
// Buscar (/buscar). Mensajes y Mi perfil todavía no existen como pantallas
// (docs/decisiones-tecnicas.md), así que no se enlazan aquí para no dar 404;
// se añaden cuando se construyan esas pantallas.
// Objetivos táctiles de al menos 44×44px (accesibilidad, docs/guia-visual.md).
export function BarraInferior() {
  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-10 flex items-center justify-around border-t border-slate-200 bg-white py-1 lg:hidden"
    >
      <Link
        href="/"
        className="flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-lg px-3 py-1.5 text-slate-600 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
      >
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-5">
          <path d="m4 11 8-7 8 7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6 10v9h12v-9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="text-xs font-medium">Inicio</span>
      </Link>

      <Link
        href="/buscar"
        className="flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-lg px-3 py-1.5 text-slate-600 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
      >
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className="size-5">
          <circle cx="11" cy="11" r="6" />
          <path d="m20 20-4.3-4.3" strokeLinecap="round" />
        </svg>
        <span className="text-xs font-medium">Buscar</span>
      </Link>

      <Link
        href="/#compositor"
        className="flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-full bg-brand-700 px-4 py-2 text-white hover:bg-brand-800 focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
      >
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-5">
          <path d="M12 5v14M5 12h14" strokeLinecap="round" />
        </svg>
        <span className="sr-only">Publicar</span>
      </Link>
    </nav>
  );
}
