// Regla decidida en docs/producto.md: una empresa cuyo dominio de correo no
// coincide con su web se registra igualmente, pero sin distintivo. El distintivo
// aparece solo cuando confirma un correo cuyo dominio sí coincide.
import { dominioDeCorreo, puedeVerificarse } from "@/lib/dominios";
import { db } from "@/server/db";

export type ResultadoVerificacionEmpresa =
  | { verificada: true; dominio: string }
  | { verificada: false; motivo: string };

/**
 * Se llama al confirmar el correo. Si la cuenta es de empresa y el dominio
 * coincide con su web, le da el distintivo. Nunca lo quita por su cuenta.
 */
export async function revisarVerificacionDeEmpresa(
  userId: string,
): Promise<ResultadoVerificacionEmpresa> {
  const empresa = await db.empresa.findUnique({
    where: { userId },
    select: { id: true, web: true, user: { select: { email: true, emailVerified: true } } },
  });

  if (!empresa) return { verificada: false, motivo: "la cuenta no es de empresa" };
  if (!empresa.user.emailVerified) {
    return { verificada: false, motivo: "el correo no está confirmado" };
  }

  const resultado = puedeVerificarse(empresa.user.email, empresa.web);
  if (!resultado.verificable) {
    return { verificada: false, motivo: resultado.motivo };
  }

  const dominio = dominioDeCorreo(empresa.user.email)!;
  await db.empresa.update({
    where: { id: empresa.id },
    data: { verificada: true, dominioVerificado: dominio },
  });

  return { verificada: true, dominio };
}
