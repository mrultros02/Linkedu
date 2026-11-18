// Qué perfiles profesionales puede ver quien mira (skill rgpd-privacidad).
// Vive aquí porque lo necesitan la búsqueda y las sugerencias: si cada
// pantalla llevara su copia, una acabaría enseñando lo que la otra oculta.
import type { VisibilidadPerfil } from "@/generated/prisma/enums";
import type { Visitante } from "@/server/auth/session";
import { db } from "@/server/db";

export type AccesoVisitante = {
  visibilidades: VisibilidadPerfil[];
  /** Quien mira es una cuenta de empresa con distintivo de verificación. */
  empresaVerificada: boolean;
};

/**
 * `PUBLICO` lo ve cualquiera; `SOLO_EMPRESAS_VERIFICADAS`, solo una cuenta de
 * empresa con distintivo. `PRIVADO` no sale nunca en un listado, ni para su
 * dueño: a su propio perfil llega por "Mi perfil".
 *
 * Devuelve también si es una empresa verificada porque sale de la misma
 * consulta y es lo que decide otra cosa de la misma pantalla: si puede
 * escribir a cualquier formador (docs/producto.md).
 */
export async function accesoDelVisitante(visitante: Visitante): Promise<AccesoVisitante> {
  if (visitante.tipo !== "usuario" || visitante.usuario.tipoCuenta !== "EMPRESA") {
    return { visibilidades: ["PUBLICO"], empresaVerificada: false };
  }

  const empresa = await db.empresa.findUnique({
    where: { userId: visitante.usuario.id },
    select: { verificada: true },
  });
  if (!empresa?.verificada) return { visibilidades: ["PUBLICO"], empresaVerificada: false };

  return { visibilidades: ["PUBLICO", "SOLO_EMPRESAS_VERIFICADAS"], empresaVerificada: true };
}

/** Atajo para quien solo necesita las visibilidades. */
export async function visibilidadesPermitidas(visitante: Visitante): Promise<VisibilidadPerfil[]> {
  return (await accesoDelVisitante(visitante)).visibilidades;
}
