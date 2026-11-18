// Filtros de la pantalla de búsqueda (/buscar). Viajan en la URL igual que el
// sector: así el servidor los lee sin JavaScript, el enlace se puede compartir
// y la paginación los conserva. Todo lo de este archivo es puro y tiene prueba.
import {
  PARAM_BUSQUEDA,
  PARAM_PAGINA,
  PARAM_SECTOR,
  paginaDeParametros,
  sectorDeParametros,
  textoDeParametros,
} from "@/lib/filtro-sector";
import type { CodigoSector } from "@/lib/sectores";

export const PARAM_HABILIDAD = "habilidad";
export const PARAM_ENCAJE_MINIMO = "encajeMin";

export const RUTA_BUSQUEDA = "/buscar";

/** Opciones del filtro opcional de encaje mínimo (docs/producto.md). 0 = cualquiera. */
export const ENCAJES_MINIMOS = [0, 40, 60, 80, 100] as const;

/**
 * Tope de habilidades exigidas a la vez. La taxonomía del lanzamiento tiene
 * 26: pedir más de 12 no acota, solo alarga la URL y hunde todos los encajes.
 */
export const MAXIMO_HABILIDADES = 12;

export type FiltrosBusqueda = {
  sector: CodigoSector | null;
  texto: string;
  /** Códigos de la taxonomía, sin repetidos. Los inventados los descarta la consulta. */
  habilidades: string[];
  encajeMinimo: number;
  pagina: number;
};

type Parametros = Record<string, string | string[] | undefined> | undefined;

/** Lee los códigos de habilidad, que llegan repetidos (?habilidad=aws&habilidad=docker). */
export function habilidadesDeParametros(params: Parametros): string[] {
  const valor = params?.[PARAM_HABILIDAD];
  if (valor == null) return [];
  const bruta = Array.isArray(valor) ? valor : [valor];

  const limpias: string[] = [];
  for (const entrada of bruta) {
    const codigo = entrada.trim();
    if (codigo !== "" && !limpias.includes(codigo)) limpias.push(codigo);
  }
  return limpias.slice(0, MAXIMO_HABILIDADES);
}

/**
 * Encaje mínimo. Solo se aceptan las opciones del desplegable: un valor
 * inventado (?encajeMin=37) se ignora, igual que un sector inventado, para que
 * la URL y el control de la pantalla nunca digan cosas distintas.
 */
export function encajeMinimoDeParametros(params: Parametros): number {
  const valor = params?.[PARAM_ENCAJE_MINIMO];
  const texto = Array.isArray(valor) ? valor[0] : valor;
  const numero = Number(texto);
  return (ENCAJES_MINIMOS as readonly number[]).includes(numero) ? numero : 0;
}

export function filtrosDeParametros(params: Parametros): FiltrosBusqueda {
  return {
    sector: sectorDeParametros(params),
    texto: textoDeParametros(params),
    habilidades: habilidadesDeParametros(params),
    encajeMinimo: encajeMinimoDeParametros(params),
    pagina: paginaDeParametros(params),
  };
}

/**
 * URL de la búsqueda con estos filtros. `cambios` permite derivar una variante
 * (otra página, una habilidad menos) sin tener que rearmar el resto a mano.
 * La página solo se escribe a partir de la 2: la 1 es la URL limpia.
 */
export function construirUrlBusqueda(
  filtros: FiltrosBusqueda,
  cambios: Partial<FiltrosBusqueda> = {},
): string {
  const { sector, texto, habilidades, encajeMinimo, pagina } = { ...filtros, ...cambios };

  const params = new URLSearchParams();
  if (sector) params.set(PARAM_SECTOR, sector);
  if (texto) params.set(PARAM_BUSQUEDA, texto);
  for (const codigo of habilidades) params.append(PARAM_HABILIDAD, codigo);
  if (encajeMinimo > 0) params.set(PARAM_ENCAJE_MINIMO, String(encajeMinimo));
  if (pagina > 1) params.set(PARAM_PAGINA, String(pagina));

  const consulta = params.toString();
  return consulta ? `${RUTA_BUSQUEDA}?${consulta}` : RUTA_BUSQUEDA;
}

/** URL sin una habilidad concreta, para la ✕ de cada chip de filtro activo. */
export function urlSinHabilidad(filtros: FiltrosBusqueda, codigo: string): string {
  return construirUrlBusqueda(filtros, {
    habilidades: filtros.habilidades.filter((otra) => otra !== codigo),
    pagina: 1,
  });
}

/** ¿Hay algún filtro puesto más allá del sector de la barra superior? */
export function hayFiltrosPropios(filtros: FiltrosBusqueda): boolean {
  return filtros.texto !== "" || filtros.habilidades.length > 0 || filtros.encajeMinimo > 0;
}
