// Validación del compositor del feed. Solo texto: docs/producto.md deja fuera
// de esta versión que los usuarios añadan imágenes. El resto de tipos (curso,
// búsqueda, logro) se crean desde sus propias pantallas, que aún no existen.
import { z } from "zod";

export const crearPublicacionSchema = z.object({
  contenido: z
    .string()
    .trim()
    .min(1, "Escribe algo para publicar")
    .max(2000, "Demasiado largo (máximo 2000 caracteres)"),
});

export type EstadoPublicar = { ok: boolean; error?: string };
export const ESTADO_PUBLICAR_INICIAL: EstadoPublicar = { ok: false };
