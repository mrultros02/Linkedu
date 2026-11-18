// Descripción escrita a mano de cada imagen de los datos iniciales.
//
// Misma regla que las imágenes de las publicaciones (docs/decisiones-tecnicas.md):
// toda imagen lleva su descripción escrita a mano, mirándola. Un texto
// automático ("foto de perfil de X") no describe nada, y una imagen sin
// describir deja fuera a quien usa lector de pantalla.
//
// Vive aquí, junto a la ruta del archivo, porque en esta versión **todas** las
// imágenes vienen de `public/seed/`: no hay subida de imágenes todavía
// (docs/producto.md). Cuando la haya, esta descripción tendrá que viajar en la
// base de datos, al lado de la foto, como ya hace `imagenTextoAlternativo` en
// `Publicacion`.
const DESCRIPCIONES: Record<string, string> = {
  "/seed/lucia-fernandez.png":
    "Mujer joven de pelo negro ondulado por los hombros, sonriente, con chaqueta negra sobre camiseta oscura.",
  "/seed/marina-costa.png":
    "Mujer de mediana edad con el pelo castaño muy corto y gafas rectangulares, de expresión serena, con camisa azul marino.",
  "/seed/mateo-herrera.png":
    "Hombre joven de pelo oscuro rizado y barba corta, sonriente, con chaqueta gris con cremallera sobre camiseta blanca.",
  "/seed/diego-salazar.png":
    "Hombre de mediana edad con el pelo castaño corto y barba recortada, sonriente, con camisa azul claro.",
  "/seed/paula-ibanez.png":
    "Mujer joven de melena larga y ondulada color castaño rojizo, sonriente, con americana beige sobre camiseta blanca.",
  "/seed/adrian-font.png":
    "Hombre joven de pelo oscuro y rizado algo voluminoso, sonriente, con americana gris oscuro sobre camisa azul claro.",
  "/seed/ruben-alcazar.png":
    "Hombre joven de pelo oscuro rizado, gafas redondas de pasta y barba corta, sonriente, con jersey verde oscuro sobre camisa azul claro.",
};

/**
 * La descripción de una imagen, o `null` si no la tiene.
 *
 * Los **logotipos** de las empresas no están aquí a propósito: son marcas
 * geométricas cuyo significado es el nombre de la empresa, que va escrito al
 * lado, así que son decorativas. Un **retrato**, en cambio, dice algo que el
 * texto no dice.
 */
export function descripcionDeImagen(ruta: string | null | undefined): string | null {
  return ruta ? DESCRIPCIONES[ruta] ?? null : null;
}
