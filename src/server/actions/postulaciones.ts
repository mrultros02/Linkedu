"use server";

// Qué hace la empresa con una postulación: aceptarla, descartarla o deshacer
// su decisión (docs/producto.md). Solo la empresa dueña de la búsqueda: la
// comprobación no mira lo que diga el formulario, sino de quién es la
// búsqueda a la que pertenece esa postulación.
import { revalidatePath } from "next/cache";

import { responderPostulacionSchema } from "@/schemas/postulaciones";
import { exigirEmpresa } from "@/server/auth/session";
import { db } from "@/server/db";

export async function responderPostulacion(formData: FormData): Promise<void> {
  const usuario = await exigirEmpresa();

  const analisis = responderPostulacionSchema.safeParse({
    postulacionId: formData.get("postulacionId"),
    decision: formData.get("decision"),
  });
  if (!analisis.success) return;

  const { postulacionId, decision } = analisis.data;

  // La postulación tiene que ser de una búsqueda de MI empresa.
  const postulacion = await db.postulacion.findFirst({
    where: { id: postulacionId, busqueda: { empresa: { userId: usuario.id } } },
    select: { id: true, busquedaId: true },
  });
  if (!postulacion) return;

  await db.postulacion.update({ where: { id: postulacion.id }, data: { estado: decision } });

  revalidatePath(`/busquedas/${postulacion.busquedaId}`);
  revalidatePath("/busquedas");
  // El profesional ve el estado de la suya en su pantalla y en el feed.
  revalidatePath("/mis-postulaciones");
  revalidatePath("/");
}
