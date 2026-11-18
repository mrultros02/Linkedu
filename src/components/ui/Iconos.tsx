// Iconos pequeños del feed: el tipo de publicación y las acciones se
// distinguen con icono + etiqueta de texto, nunca con un color propio
// (docs/guia-visual.md, regla central de la sección 6). Todos decorativos:
// el texto que los acompaña ya dice lo mismo, así que van con aria-hidden.
type Props = { className?: string };

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function IconoCorazon({ className = "size-4", relleno = false }: Props & { relleno?: boolean }) {
  return (
    <svg {...base} fill={relleno ? "currentColor" : "none"} className={className}>
      <path d="M12 20s-7-4.35-9.5-8.8C.8 7.9 2.3 4.5 5.6 4A4.9 4.9 0 0 1 12 6.5 4.9 4.9 0 0 1 18.4 4c3.3.5 4.8 3.9 3.1 7.2C19 15.65 12 20 12 20Z" />
    </svg>
  );
}

export function IconoComentario({ className = "size-4" }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="M4 5h16v11H9l-5 4V5Z" />
    </svg>
  );
}

export function IconoBusqueda({ className = "size-4" }: Props) {
  return (
    <svg {...base} className={className}>
      <circle cx="11" cy="11" r="6" />
      <path d="m20 20-4.3-4.3" />
    </svg>
  );
}

export function IconoCurso({ className = "size-4" }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="m12 4 9 4-9 4-9-4 9-4Z" />
      <path d="M6 10.5V16c0 1.1 2.7 2 6 2s6-.9 6-2v-5.5" />
    </svg>
  );
}

export function IconoLogro({ className = "size-4" }: Props) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="8" r="5" />
      <path d="m8.5 12.5-1.5 7 5-2.5 5 2.5-1.5-7" />
    </svg>
  );
}

export function IconoPersonaMas({ className = "size-4" }: Props) {
  return (
    <svg {...base} className={className}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M3 19c0-3 2.7-5 6-5s6 2 6 5" />
      <path d="M18 8v4m-2-2h4" />
    </svg>
  );
}

export function IconoEmpresaMas({ className = "size-4" }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="M4 20V7l6-3 6 3v13" />
      <path d="M10 20v-4h4v4M4 20h16" />
      <path d="M19 9v4m-2-2h4" />
    </svg>
  );
}

export function IconoCheck({ className = "size-4" }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="m5 12.5 4.5 4.5L19 7" />
    </svg>
  );
}

export function IconoAviso({ className = "size-4" }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="M12 3 2 20h20L12 3Z" />
      <path d="M12 10v4m0 3h.01" />
    </svg>
  );
}

export function IconoSalir({ className = "size-4" }: Props) {
  return (
    <svg {...base} className={className}>
      <path d="M15 17l5-5-5-5M20 12H9M12 20H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h6" />
    </svg>
  );
}

export function IconoMensaje({ className = "size-4" }: Props) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} className={className}>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m3.5 7 8.5 6 8.5-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
