// Validación de la edición de perfil. Solo los campos principales
// (docs/producto.md, recorte 4: "edición avanzada de perfiles" queda fuera):
// certificaciones, cursos, alianzas y búsquedas no se editan todavía.
import { z } from "zod";

export const NIVELES = ["BASICO", "INTERMEDIO", "AVANZADO", "EXPERTO"] as const;
export const DISPONIBILIDADES = ["DISPONIBLE", "NO_DISPONIBLE"] as const;
export const VISIBILIDADES = ["PUBLICO", "SOLO_EMPRESAS_VERIFICADAS", "PRIVADO"] as const;

export const nivelSchema = z.enum(NIVELES);
export const disponibilidadSchema = z.enum(DISPONIBILIDADES);
export const visibilidadSchema = z.enum(VISIBILIDADES);

/** Texto opcional: el campo vacío se guarda como null, no como "". */
const opcional = (maximo: number, mensaje: string) =>
  z
    .string()
    .trim()
    .max(maximo, mensaje)
    .transform((texto) => (texto === "" ? null : texto));

export const editarPerfilProfesionalSchema = z.object({
  titular: z
    .string()
    .trim()
    .min(3, "Escribe tu titular: a qué te dedicas en una línea")
    .max(120, "El titular es demasiado largo (máximo 120 caracteres)"),
  resumen: opcional(1000, "El resumen es demasiado largo (máximo 1000 caracteres)"),
  ubicacion: opcional(100, "La ubicación es demasiado larga (máximo 100 caracteres)"),
  sectorId: z.string().trim().min(1, "Elige un sector"),
  disponibilidad: disponibilidadSchema,
  visibilidad: visibilidadSchema,
});

export const editarEmpresaSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, "Escribe el nombre de la empresa")
    .max(80, "El nombre es demasiado largo (máximo 80 caracteres)"),
  descripcion: opcional(1000, "La descripción es demasiado larga (máximo 1000 caracteres)"),
  web: z
    .string()
    .trim()
    .min(4, "Escribe la web de la empresa")
    .max(200, "La dirección es demasiado larga"),
  sectorIds: z.array(z.string().trim().min(1)).min(1, "Elige al menos un sector"),
});

export type DatosPerfilProfesional = z.infer<typeof editarPerfilProfesionalSchema>;
export type DatosEmpresa = z.infer<typeof editarEmpresaSchema>;
