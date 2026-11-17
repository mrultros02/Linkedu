// Validación de las acciones del feed que exigen cuenta: me gusta, comentar,
// postularse, conectar y seguir (docs/producto.md). Los identificadores llegan
// como campos ocultos del formulario; se vuelven a comprobar en el servidor
// contra la base de datos, nunca se confía en que existan de verdad.
import { z } from "zod";

const id = z.string().trim().min(1, "Falta un identificador");

export const meGustaSchema = z.object({ publicacionId: id });

export const comentarioSchema = z.object({
  publicacionId: id,
  contenido: z
    .string()
    .trim()
    .min(1, "Escribe un comentario")
    .max(500, "Demasiado largo (máximo 500 caracteres)"),
});

export const postularseSchema = z.object({ busquedaId: id });
export const conectarSchema = z.object({ perfilProfesionalId: id });
export const seguirEmpresaSchema = z.object({ empresaId: id });
