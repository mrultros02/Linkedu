// Validación de la respuesta de una empresa a una postulación.
// Los cuatro estados viven en la base de datos (`EstadoPostulacion`); aquí
// solo se valida a cuál se puede pasar desde la pantalla: ENVIADA la pone el
// profesional al postularse, no la empresa.
import { z } from "zod";

export const DECISIONES = ["ACEPTADA", "RECHAZADA", "VISTA"] as const;

export const responderPostulacionSchema = z.object({
  postulacionId: z.string().trim().min(1, "Falta un identificador").max(60),
  /** VISTA es "deshacer": vuelve a dejarla sin decidir. */
  decision: z.enum(DECISIONES),
});
