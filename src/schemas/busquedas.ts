// Validación de una búsqueda publicada por una empresa (docs/producto.md:
// "Búsquedas publicadas"). Solo los cuatro campos decididos: título, texto,
// modalidad y habilidades exigidas.
//
// Lo que este esquema NO puede comprobar: que las habilidades sean de verdad
// de la taxonomía y del sector de la empresa. Eso solo se sabe consultando la
// base de datos, así que lo hace la acción (`publicarBusqueda`). Aquí se
// valida la forma; allí, la pertenencia.
import { z } from "zod";

import { MODALIDADES } from "@/lib/modalidades";

/**
 * Entre 1 y 8 habilidades exigidas. El mínimo, porque una búsqueda sin
 * habilidades no tiene encaje que calcular y es justo lo que la distingue de
 * una publicación cualquiera. El máximo, porque el encaje se explica diciendo
 * qué falta ("le falta Terraform"), y sobre 15 habilidades esa frase deja de
 * explicar nada.
 */
export const MIN_HABILIDADES_BUSQUEDA = 1;
export const MAX_HABILIDADES_BUSQUEDA = 8;

export const MAX_TITULO_BUSQUEDA = 120;
export const MAX_DESCRIPCION_BUSQUEDA = 2000;

export const publicarBusquedaSchema = z.object({
  titulo: z
    .string()
    .trim()
    .min(5, "Escribe qué buscas, aunque sea en pocas palabras")
    .max(MAX_TITULO_BUSQUEDA, `El título es demasiado largo (máximo ${MAX_TITULO_BUSQUEDA} caracteres)`),
  descripcion: z
    .string()
    .trim()
    .min(20, "Cuenta algo más: qué hay que hacer y para quién")
    .max(
      MAX_DESCRIPCION_BUSQUEDA,
      `El texto es demasiado largo (máximo ${MAX_DESCRIPCION_BUSQUEDA} caracteres)`,
    ),
  // Obligatoria en el formulario aunque la columna admita nulo: las cinco
  // búsquedas de los datos iniciales la tienen y la tarjeta del feed la
  // enseña, así que una búsqueda nueva sin modalidad se vería incompleta.
  modalidad: z.enum(MODALIDADES, { error: "Elige una modalidad" }),
  habilidadIds: z
    .array(z.string().trim().min(1))
    .min(MIN_HABILIDADES_BUSQUEDA, "Exige al menos una habilidad: es lo que calcula el encaje")
    .max(MAX_HABILIDADES_BUSQUEDA, `Como mucho ${MAX_HABILIDADES_BUSQUEDA} habilidades`),
});

export type DatosBusqueda = z.infer<typeof publicarBusquedaSchema>;

/**
 * Cerrar una búsqueda. Solo el id: quién puede cerrarla no se pregunta al
 * formulario, se comprueba en la consulta contra el dueño.
 */
export const cerrarBusquedaSchema = z.object({
  busquedaId: z.string().trim().min(1).max(60),
});
