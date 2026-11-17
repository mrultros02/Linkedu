import { esCodigoSector } from "@/lib/sectores";

// Un icono por sector: el color nunca va solo (daltonismo).
// docs/guia-visual.md, regla 2 de accesibilidad.
const TRAZOS: Record<string, React.ReactNode> = {
  // Escudo
  ciberseguridad: <path d="M12 3 5 6v5c0 4.5 3 8 7 9 4-1 7-4.5 7-9V6l-7-3Z" />,
  // Nube
  "cloud-devops": <path d="M7 17h9a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1.2A3.4 3.4 0 0 0 7 17Z" />,
  // Signos de código
  "desarrollo-software": <path d="m9 8-4 4 4 4m6-8 4 4-4 4" />,
  // Nodos conectados
  "datos-ia": (
    <>
      <circle cx="6" cy="12" r="2" />
      <circle cx="18" cy="7" r="2" />
      <circle cx="18" cy="17" r="2" />
      <path d="m8 11 8-3m-8 4 8 3" />
    </>
  ),
};

export function IconoSector({ codigo, className }: { codigo: string | null | undefined; className?: string }) {
  if (!esCodigoSector(codigo)) return null;

  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ?? "size-4"}
    >
      {TRAZOS[codigo]}
    </svg>
  );
}
