"use server";

// Conectar (profesional-profesional, pendiente de aceptación) y seguir a una
// empresa (sin aceptación). docs/producto.md. Las dos empiezan comprobando
// sesión de profesional: son acciones del sidebar de sugerencias.
import { revalidatePath } from "next/cache";

import { Prisma } from "@/generated/prisma/client";
import { conectarSchema, seguirEmpresaSchema } from "@/schemas/interacciones";
import { exigirProfesional } from "@/server/auth/session";
import { db } from "@/server/db";

/** Enviar una solicitud de conexión a otro profesional. Formulario sin JavaScript. */
export async function enviarSolicitudConexion(formData: FormData): Promise<void> {
  const usuario = await exigirProfesional();

  const analisis = conectarSchema.safeParse({
    perfilProfesionalId: formData.get("perfilProfesionalId"),
  });
  if (!analisis.success) return;

  const perfil = await db.perfilProfesional.findUnique({
    where: { userId: usuario.id },
    select: { id: true },
  });
  if (!perfil || perfil.id === analisis.data.perfilProfesionalId) return;

  const destino = await db.perfilProfesional.findUnique({
    where: { id: analisis.data.perfilProfesionalId },
    select: { id: true },
  });
  if (!destino) return;

  const [menor, mayor] = [perfil.id, destino.id].sort();
  const parOrdenado = `${menor}_${mayor}`;

  try {
    await db.conexion.create({
      data: { solicitanteId: perfil.id, receptorId: destino.id, parOrdenado },
    });
  } catch (error) {
    // Ya existía una conexión (pendiente, aceptada o rechazada) entre los dos.
    if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) throw error;
  }

  revalidatePath("/");
}

/** Seguir a una empresa. Sin aceptación: se crea directamente. */
export async function seguirEmpresa(formData: FormData): Promise<void> {
  const usuario = await exigirProfesional();

  const analisis = seguirEmpresaSchema.safeParse({ empresaId: formData.get("empresaId") });
  if (!analisis.success) return;

  const perfil = await db.perfilProfesional.findUnique({
    where: { userId: usuario.id },
    select: { id: true },
  });
  if (!perfil) return;

  const empresa = await db.empresa.findUnique({
    where: { id: analisis.data.empresaId },
    select: { id: true },
  });
  if (!empresa) return;

  try {
    await db.seguimientoEmpresa.create({
      data: { profesionalId: perfil.id, empresaId: empresa.id },
    });
  } catch (error) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) throw error;
  }

  revalidatePath("/");
}
