// Pesos del orden del feed (docs/producto.md). Están aquí solos para poder
// ajustarlos probando con los datos iniciales sin tocar la lógica.
export const PESOS = {
  recencia: 0.45,
  relevancia: 0.35,
  habilidades: 0.2,
} as const;

/** A los 3 días una publicación vale la mitad. Sin exponenciales: explicable. */
export const DIAS_MITAD = 3;

/** Peso de cada señal de relevancia; juntas no pasan de 1. */
export const RELEVANCIA = {
  mismoSector: 0.6,
  autorRelacionado: 0.5,
} as const;

/** Cuántas publicaciones se puntúan como máximo, y de cuántos días atrás. */
export const VENTANA = { dias: 30, maximo: 200, porPagina: 20 } as const;
