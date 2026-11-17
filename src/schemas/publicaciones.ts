// Validación del compositor del feed. Por ahora solo texto e imagen por URL
// (docs/producto.md, portada): el resto de tipos (curso, búsqueda, logro) se
// crean desde sus propias pantallas, que todavía no existen.
import { z } from "zod";

export const crearPublicacionSchema = z.object({
  contenido: z
    .string()
    .trim()
    .min(1, "Escribe algo para publicar")
    .max(2000, "Demasiado largo (máximo 2000 caracteres)"),
  // Opcional y puede llegar como cadena vacía desde el formulario.
  imagenUrl: z
    .union([z.string().trim().toLowerCase().url("Esa URL de imagen no parece válida"), z.literal("")])
    .optional(),
});

export type EstadoPublicar = { ok: boolean; error?: string };
export const ESTADO_PUBLICAR_INICIAL: EstadoPublicar = { ok: false };
