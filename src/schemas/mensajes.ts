// Validación de la mensajería. Los identificadores llegan como campos ocultos
// del formulario y se vuelven a comprobar contra la base de datos: nunca se
// confía en que el destinatario exista ni en que quien escribe pueda hacerlo.
import { z } from "zod";

const id = z.string().trim().min(1, "Falta un identificador").max(60);

export const abrirConversacionSchema = z.object({ destinatarioUserId: id });

export const enviarMensajeSchema = z.object({
  conversacionId: id,
  contenido: z
    .string()
    .trim()
    .min(1, "Escribe un mensaje")
    .max(2000, "Demasiado largo (máximo 2000 caracteres)"),
});

export type EstadoEnviar = { ok: boolean; error?: string };
export const ESTADO_ENVIAR_INICIAL: EstadoEnviar = { ok: false };
