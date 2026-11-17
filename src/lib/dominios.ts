// Verificación de empresas por dominio de correo (docs/producto.md).
// Una empresa se registra con un correo de su propio dominio, que debe coincidir
// con su web. Los proveedores gratuitos no valen.
// Si el dominio no coincide, la empresa se registra igualmente pero sin distintivo.

const PROVEEDORES_GRATUITOS = new Set([
  "gmail.com",
  "googlemail.com",
  "outlook.com",
  "outlook.es",
  "hotmail.com",
  "hotmail.es",
  "live.com",
  "msn.com",
  "yahoo.com",
  "yahoo.es",
  "icloud.com",
  "me.com",
  "aol.com",
  "gmx.com",
  "gmx.es",
  "mail.com",
  "protonmail.com",
  "proton.me",
  "zoho.com",
  "yandex.com",
  "terra.es",
  "telefonica.net",
]);

/** Devuelve el dominio en minúsculas, o null si el correo no tiene forma de correo. */
export function dominioDeCorreo(correo: string): string | null {
  const partes = correo.trim().toLowerCase().split("@");
  if (partes.length !== 2) return null;
  const dominio = partes[1];
  return dominio && dominio.includes(".") ? dominio : null;
}

/** Quita el protocolo, las barras y el "www." para quedarse con el dominio de una web. */
export function dominioDeWeb(web: string): string | null {
  const limpio = web
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, "")
    .replace(/\/.*$/, "")
    .replace(/^www\./, "");
  return limpio.includes(".") ? limpio : null;
}

export function esProveedorGratuito(correo: string): boolean {
  const dominio = dominioDeCorreo(correo);
  return dominio !== null && PROVEEDORES_GRATUITOS.has(dominio);
}

/**
 * ¿El correo pertenece al dominio de la web de la empresa?
 * Acepta subdominios: formacion@cursos.ejemplo.es vale para ejemplo.es.
 */
export function correoCoincideConWeb(correo: string, web: string): boolean {
  const dCorreo = dominioDeCorreo(correo);
  const dWeb = dominioDeWeb(web);
  if (!dCorreo || !dWeb) return false;
  return dCorreo === dWeb || dCorreo.endsWith(`.${dWeb}`);
}

export type ResultadoVerificacion =
  | { verificable: true }
  | { verificable: false; motivo: "proveedor-gratuito" | "dominio-no-coincide" | "datos-invalidos" };

/**
 * Decide si una empresa puede llegar a lucir distintivo de verificación.
 * No bloquea el registro: solo dice si el distintivo es alcanzable.
 */
export function puedeVerificarse(correo: string, web: string): ResultadoVerificacion {
  if (!dominioDeCorreo(correo) || !dominioDeWeb(web)) {
    return { verificable: false, motivo: "datos-invalidos" };
  }
  if (esProveedorGratuito(correo)) {
    return { verificable: false, motivo: "proveedor-gratuito" };
  }
  if (!correoCoincideConWeb(correo, web)) {
    return { verificable: false, motivo: "dominio-no-coincide" };
  }
  return { verificable: true };
}
