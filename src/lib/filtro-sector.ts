// El sector elegido viaja en la URL (?sector=ciberseguridad) para que el feed y
// la búsqueda lean el mismo valor, se renderice en el servidor y el enlace se
// pueda compartir. "Todos" se representa con la ausencia del parámetro.
import { esCodigoSector, type CodigoSector } from "@/lib/sectores";

export const PARAM_SECTOR = "sector";
export const PARAM_BUSQUEDA = "q";

/** Lee el sector de los parámetros de la URL, ignorando valores inventados. */
export function sectorDeParametros(
  params: Record<string, string | string[] | undefined> | undefined,
): CodigoSector | null {
  const valor = params?.[PARAM_SECTOR];
  const codigo = Array.isArray(valor) ? valor[0] : valor;
  return esCodigoSector(codigo) ? codigo : null;
}

export function textoDeParametros(
  params: Record<string, string | string[] | undefined> | undefined,
): string {
  const valor = params?.[PARAM_BUSQUEDA];
  const texto = Array.isArray(valor) ? valor[0] : valor;
  return (texto ?? "").trim();
}

/** Construye una URL conservando el sector elegido. */
export function conSector(ruta: string, sector: CodigoSector | null): string {
  return sector ? `${ruta}?${PARAM_SECTOR}=${sector}` : ruta;
}
