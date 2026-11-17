// Puente entre los códigos de sector de la base de datos y las clases de Tailwind.
// Hace falta un mapa fijo: Tailwind no puede generar clases a partir de texto en
// tiempo de ejecución, así que `bg-sector-${codigo}-50` NO funcionaría.
// Colores y decisiones: docs/guia-visual.md

export const CODIGOS_SECTOR = [
  "ciberseguridad",
  "cloud-devops",
  "desarrollo-software",
  "datos-ia",
] as const;

export type CodigoSector = (typeof CODIGOS_SECTOR)[number];

type EstiloSector = {
  nombre: string;
  /** Etiqueta: fondo suave + texto del sector. */
  etiqueta: string;
  /** Solo el texto, para iconos y acentos. */
  texto: string;
  /** Franja de identidad en la cabecera del perfil. */
  franja: string;
  /** Avatar de iniciales teñido con el sector. */
  avatar: string;
};

const ESTILOS: Record<CodigoSector, EstiloSector> = {
  ciberseguridad: {
    nombre: "Ciberseguridad",
    etiqueta: "bg-sector-ciberseguridad-50 text-sector-ciberseguridad-700",
    texto: "text-sector-ciberseguridad-700",
    franja: "bg-sector-ciberseguridad-700",
    avatar: "bg-sector-ciberseguridad-50 text-sector-ciberseguridad-700",
  },
  "cloud-devops": {
    nombre: "Cloud y DevOps",
    etiqueta: "bg-sector-cloud-50 text-sector-cloud-700",
    texto: "text-sector-cloud-700",
    franja: "bg-sector-cloud-700",
    avatar: "bg-sector-cloud-50 text-sector-cloud-700",
  },
  "desarrollo-software": {
    nombre: "Desarrollo de software",
    etiqueta: "bg-sector-desarrollo-50 text-sector-desarrollo-700",
    texto: "text-sector-desarrollo-700",
    franja: "bg-sector-desarrollo-700",
    avatar: "bg-sector-desarrollo-50 text-sector-desarrollo-700",
  },
  "datos-ia": {
    nombre: "Datos e IA",
    // Datos e IA usa el tono 600, no el 700 (es el que pasa contraste AA).
    etiqueta: "bg-sector-datosia-50 text-sector-datosia-600",
    texto: "text-sector-datosia-600",
    franja: "bg-sector-datosia-600",
    avatar: "bg-sector-datosia-50 text-sector-datosia-600",
  },
};

/** Clases neutras para cuando no hay sector o el código no se reconoce. */
const NEUTRO: EstiloSector = {
  nombre: "Sin sector",
  etiqueta: "bg-slate-100 text-slate-700",
  texto: "text-slate-700",
  franja: "bg-slate-300",
  avatar: "bg-slate-100 text-slate-700",
};

export function esCodigoSector(codigo: string | null | undefined): codigo is CodigoSector {
  return codigo != null && (CODIGOS_SECTOR as readonly string[]).includes(codigo);
}

export function estiloSector(codigo: string | null | undefined): EstiloSector {
  return esCodigoSector(codigo) ? ESTILOS[codigo] : NEUTRO;
}
