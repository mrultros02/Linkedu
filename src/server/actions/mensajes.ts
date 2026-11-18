"use server";

// Escrituras de la mensajería: abrir una conversación y enviar un mensaje.
// Las dos empiezan por `exigirUsuario()` (el invitado no escribe) y vuelven a
// comprobar los permisos contra la base de datos: lo que diga el formulario
// sobre con quién se habla no se cree nunca.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  abrirConversacionSchema,
  enviarMensajeSchema,
  type EstadoEnviar,
} from "@/schemas/mensajes";
import { exigirUsuario } from "@/server/auth/session";
import { db } from "@/server/db";
import { cargarParte, comprobarContacto } from "@/server/mensajeria/contacto";
import { buscarConversacionCon } from "@/server/queries/mensajes";

/**
 * Abre la conversación con alguien y lleva a ella. Si ya existe una, va a esa:
 * no puede haber dos conversaciones con la misma persona (la base de datos no
 * lo impide, lo impide este código — ver docs/decisiones-tecnicas.md).
 *
 * El error no se pierde: viaja en la URL de /mensajes como `?error=`, porque
 * esto se llama desde botones repartidos por el perfil y la búsqueda, donde no
 * hay sitio para un hueco de error.
 */
export async function abrirConversacion(formData: FormData): Promise<void> {
  const usuario = await exigirUsuario();

  const analisis = abrirConversacionSchema.safeParse({
    destinatarioUserId: formData.get("destinatarioUserId"),
  });
  if (!analisis.success) redirect("/mensajes");

  const { destinatarioUserId } = analisis.data;

  const existente = await buscarConversacionCon(usuario, destinatarioUserId);
  if (existente) redirect(`/mensajes/${existente}`);

  const contacto = await comprobarContacto(usuario, destinatarioUserId);
  if (!contacto.permitido) {
    redirect(`/mensajes?error=${encodeURIComponent(contacto.motivo)}`);
  }

  const quienEscribe = await cargarParte(usuario.id);

  const conversacion = await db.conversacion.create({
    data: {
      iniciadaPorId: usuario.id,
      iniciadaPorEmpresaId: quienEscribe?.empresaId ?? null,
      // Se decide aquí y no se recalcula nunca (docs/decisiones-tecnicas.md).
      cuentaParaLimite: contacto.cuentaParaLimite,
      participantes: {
        create: [{ usuarioId: usuario.id }, { usuarioId: destinatarioUserId }],
      },
    },
    select: { id: true },
  });

  redirect(`/mensajes/${conversacion.id}`);
}

/** Envía un mensaje a una conversación en la que ya participo. */
export async function enviarMensaje(
  _estadoPrevio: EstadoEnviar,
  formData: FormData,
): Promise<EstadoEnviar> {
  const usuario = await exigirUsuario();

  const analisis = enviarMensajeSchema.safeParse({
    conversacionId: formData.get("conversacionId"),
    contenido: formData.get("contenido"),
  });
  if (!analisis.success) {
    return { ok: false, error: analisis.error.issues[0]?.message ?? "Revisa el mensaje." };
  }

  const { conversacionId, contenido } = analisis.data;

  // Responder siempre se puede, pero solo si se está dentro: esta comprobación
  // es la que impide escribir en la conversación de otras personas.
  const participa = await db.participanteConversacion.findUnique({
    where: { conversacionId_usuarioId: { conversacionId, usuarioId: usuario.id } },
    select: { id: true },
  });
  if (!participa) return { ok: false, error: "Esta conversación no es tuya." };

  const ahora = new Date();
  await db.$transaction([
    db.mensaje.create({ data: { conversacionId, autorId: usuario.id, contenido } }),
    db.conversacion.update({ where: { id: conversacionId }, data: { ultimoMensajeEn: ahora } }),
  ]);

  revalidatePath(`/mensajes/${conversacionId}`);
  revalidatePath("/mensajes");
  return { ok: true };
}
