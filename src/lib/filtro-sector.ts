// El sector elegido viaja en la URL (?sector=ciberseguridad) para que el feed y
// la búsqueda lean el mismo valor, se renderice en el servidor y el enlace se
// pueda compartir. "Todos" se representa con la ausencia del parámetro.
import { esCodigoSector, type CodigoSector } from "@/lib/sectores";

export const PARAM_SECTOR = "sector";
export const PARAM_BUSQUEDA = "q";
export const PARAM_PAGINA = "pagina";

/** Lee el sector de los parámetros de la URL, ignorando valores inventados. */
export function sectorDeParametros(
  params: Record<string, string | string[] | undefined> | undefined,
): CodigoSector | null {
  const valor = params?.[PARAM_SECTOR];
  const codigo = Array.isArray(valor) ? valor[0] : valor;
  return esCodigoSector(codigo) ? codigo : null;
}

/**
 * Tope del texto buscado. Nadie busca a una persona por 200 caracteres, y así
 * una URL con un texto enorme no llega al `contains` de la consulta.
 */
export const MAXIMO_TEXTO = 100;

export function textoDeParametros(
  params: Record<string, string | string[] | undefined> | undefined,
): string {
  const valor = params?.[PARAM_BUSQUEDA];
  const texto = Array.isArray(valor) ? valor[0] : valor;
  return (texto ?? "").trim().slice(0, MAXIMO_TEXTO);
}

/** Construye una URL conservando el sector elegido. */
export function conSector(ruta: string, sector: CodigoSector | null): string {
  return sector ? `${ruta}?${PARAM_SECTOR}=${sector}` : ruta;
}

/** Página del feed o de un listado (1 si no hay parámetro o no es válido). */
export function paginaDeParametros(
  params: Record<string, string | string[] | undefined> | undefined,
): number {
  const valor = params?.[PARAM_PAGINA];
  const texto = Array.isArray(valor) ? valor[0] : valor;
  const numero = Number(texto);
  return Number.isInteger(numero) && numero > 0 ? numero : 1;
}
