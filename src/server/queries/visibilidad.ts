// Qué perfiles profesionales puede ver quien mira (skill rgpd-privacidad).
// Vive aquí porque lo necesitan la búsqueda y las sugerencias: si cada
// pantalla llevara su copia, una acabaría enseñando lo que la otra oculta.
import type { VisibilidadPerfil } from "@/generated/prisma/enums";
import type { Visitante } from "@/server/auth/session";
import { db } from "@/server/db";

/**
 * `PUBLICO` lo ve cualquiera; `SOLO_EMPRESAS_VERIFICADAS`, solo una cuenta de
 * empresa con distintivo. `PRIVADO` no sale nunca en un listado, ni para su
 * dueño: a su propio perfil llega por "Mi perfil".
 */
export async function visibilidadesPermitidas(visitante: Visitante): Promise<VisibilidadPerfil[]> {
  const permitidas: VisibilidadPerfil[] = ["PUBLICO"];

  if (visitante.tipo === "usuario" && visitante.usuario.tipoCuenta === "EMPRESA") {
    const empresa = await db.empresa.findUnique({
      where: { userId: visitante.usuario.id },
      select: { verificada: true },
    });
    if (empresa?.verificada) permitidas.push("SOLO_EMPRESAS_VERIFICADAS");
  }

  return permitidas;
}
