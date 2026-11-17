// Iniciales a partir de un nombre, para los avatares mientras no haya foto.
// docs/producto.md: los usuarios nuevos ven sus iniciales hasta que exista la
// subida de imágenes.

export function iniciales(nombre: string): string {
  const palabras = nombre
    .trim()
    .split(/\s+/)
    .filter((palabra) => palabra.length > 0 && /\p{L}/u.test(palabra[0]!));

  if (palabras.length === 0) return "?";
  if (palabras.length === 1) return palabras[0]!.slice(0, 2).toUpperCase();

  return (palabras[0]![0]! + palabras[1]![0]!).toUpperCase();
}
