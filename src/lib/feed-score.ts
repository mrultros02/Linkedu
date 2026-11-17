// Orden del feed: mezcla de lo reciente, lo relevante y lo que encaja con tus
// habilidades (docs/producto.md). Función pura y con pruebas: el feed tiene que
// poder explicar por qué te muestra algo.
import { PESOS, DIAS_MITAD, RELEVANCIA } from "@/lib/feed-pesos";

export type SenalesPublicacion = {
  edadDias: number;
  /** La publicación es del sector del usuario. */
  mismoSector: boolean;
  /** Conexión aceptada, empresa seguida o empresa aliada. */
  autorRelacionado: boolean;
  /** Proporción 0-1 de habilidades coincidentes; 0 si no etiqueta ninguna. */
  habilidades: number;
};

export type Puntuacion = {
  total: number;
  recencia: number;
  relevancia: number;
  habilidades: number;
  /** Por qué aparece, en lenguaje llano. */
  motivos: string[];
};

export function recencia(edadDias: number): number {
  const edad = Math.max(0, edadDias);
  return 1 / (1 + edad / DIAS_MITAD);
}

export function relevancia(senales: Pick<SenalesPublicacion, "mismoSector" | "autorRelacionado">): number {
  const suma =
    (senales.mismoSector ? RELEVANCIA.mismoSector : 0) +
    (senales.autorRelacionado ? RELEVANCIA.autorRelacionado : 0);
  return Math.min(1, suma);
}

export function puntuar(senales: SenalesPublicacion): Puntuacion {
  const r = recencia(senales.edadDias);
  const rel = relevancia(senales);
  const hab = Math.min(1, Math.max(0, senales.habilidades));

  const motivos: string[] = [];
  if (senales.mismoSector) motivos.push("es de tu sector");
  if (senales.autorRelacionado) motivos.push("sigues a quien la publica");
  if (hab > 0) motivos.push("coincide con tus habilidades");
  if (senales.edadDias < 1) motivos.push("es de hoy");

  return {
    total: PESOS.recencia * r + PESOS.relevancia * rel + PESOS.habilidades * hab,
    recencia: r,
    relevancia: rel,
    habilidades: hab,
    motivos,
  };
}

export function edadEnDias(fecha: Date, ahora: Date = new Date()): number {
  return (ahora.getTime() - fecha.getTime()) / (1000 * 60 * 60 * 24);
}
