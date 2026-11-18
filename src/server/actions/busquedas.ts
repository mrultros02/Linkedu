"use server";

// Postulación de un profesional a una búsqueda publicada por una empresa
// (docs/producto.md: no se recorta, es parte del flujo principal).
import { revalidatePath } from "next/cache";

import { Prisma } from "@/generated/prisma/client";
import { postularseSchema } from "@/schemas/interacciones";
import { exigirProfesional } from "@/server/auth/session";
import { db } from "@/server/db";

/** Solo profesionales se postulan. Formulario sin JavaScript. */
export async function postularse(formData: FormData): Promise<void> {
  const usuario = await exigirProfesional();

  const analisis = postularseSchema.safeParse({ busquedaId: formData.get("busquedaId") });
  if (!analisis.success) return;

  const perfil = await db.perfilProfesional.findUnique({
    where: { userId: usuario.id },
    select: { id: true },
  });
  if (!perfil) return;

  const busqueda = await db.busqueda.findUnique({
    where: { id: analisis.data.busquedaId },
    select: { estado: true },
  });
  if (!busqueda || busqueda.estado !== "ABIERTA") return;

  try {
    await db.postulacion.create({
      data: { busquedaId: analisis.data.busquedaId, perfilProfesionalId: perfil.id },
    });
  } catch (error) {
    // Ya se había postulado antes: no es un error, es idempotente.
    if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) throw error;
  }

  revalidatePath("/");
  revalidatePath(`/busquedas/${analisis.data.busquedaId}`);
  revalidatePath("/mis-postulaciones");
}
