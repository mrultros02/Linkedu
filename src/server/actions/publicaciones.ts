"use server";

// Escrituras del feed: crear una publicación, dar/quitar me gusta y comentar.
// Las tres empiezan comprobando sesión con `exigirUsuario()` (docs/producto.md,
// regla del invitado: no puede publicar, dar me gusta ni comentar).
import { revalidatePath } from "next/cache";

import { comentarioSchema, meGustaSchema } from "@/schemas/interacciones";
import { crearPublicacionSchema, type EstadoPublicar } from "@/schemas/publicaciones";
import { exigirUsuario } from "@/server/auth/session";
import { db } from "@/server/db";
import { obtenerSectorIdDeUsuario } from "@/server/queries/usuarios";

export async function crearPublicacion(
  _estadoPrevio: EstadoPublicar,
  formData: FormData,
): Promise<EstadoPublicar> {
  const usuario = await exigirUsuario();

  const analisis = crearPublicacionSchema.safeParse({
    contenido: formData.get("contenido"),
    imagenUrl: formData.get("imagenUrl"),
  });
  if (!analisis.success) {
    return { ok: false, error: analisis.error.issues[0]?.message ?? "Revisa los datos." };
  }

  const sectorId = await obtenerSectorIdDeUsuario(usuario);
  if (!sectorId) return { ok: false, error: "No se encontró tu sector." };

  await db.publicacion.create({
    data: {
      autorId: usuario.id,
      tipo: "TEXTO_IMAGEN",
      sectorId,
      contenido: analisis.data.contenido,
      imagenUrl: analisis.data.imagenUrl || null,
    },
  });

  revalidatePath("/");
  return { ok: true };
}

/** Alternar me gusta. Formulario sin JavaScript: no necesita devolver estado. */
export async function darMeGusta(formData: FormData): Promise<void> {
  const usuario = await exigirUsuario();

  const analisis = meGustaSchema.safeParse({ publicacionId: formData.get("publicacionId") });
  if (!analisis.success) return;

  const existente = await db.meGusta.findUnique({
    where: {
      publicacionId_usuarioId: { publicacionId: analisis.data.publicacionId, usuarioId: usuario.id },
    },
  });

  if (existente) {
    await db.meGusta.delete({ where: { id: existente.id } });
  } else {
    await db.meGusta.create({ data: { publicacionId: analisis.data.publicacionId, usuarioId: usuario.id } });
  }

  revalidatePath("/");
}

/** Comentar. Formulario sin JavaScript: la validación mínima evita comentarios vacíos. */
export async function comentarPublicacion(formData: FormData): Promise<void> {
  const usuario = await exigirUsuario();

  const analisis = comentarioSchema.safeParse({
    publicacionId: formData.get("publicacionId"),
    contenido: formData.get("contenido"),
  });
  if (!analisis.success) return;

  await db.comentario.create({
    data: {
      publicacionId: analisis.data.publicacionId,
      usuarioId: usuario.id,
      contenido: analisis.data.contenido,
    },
  });

  revalidatePath("/");
}
