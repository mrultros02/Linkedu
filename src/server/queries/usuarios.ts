// Lecturas pequeñas sobre el usuario de la sesión, reutilizables por varias
// pantallas (portada, perfil...).
import type { UsuarioSesion } from "@/server/auth/session";
import { db } from "@/server/db";

/**
 * Código del sector del usuario de la sesión: el suyo si es profesional, el
 * primero de su empresa si es empresa. Null si aún no tiene fila de dominio
 * (no debería pasar: registro crea las dos cosas juntas) o si no inició sesión.
 */
export async function obtenerSectorDeUsuario(
  usuario: UsuarioSesion | null,
): Promise<string | null> {
  if (!usuario) return null;

  if (usuario.tipoCuenta === "PROFESIONAL") {
    const perfil = await db.perfilProfesional.findUnique({
      where: { userId: usuario.id },
      select: { sector: { select: { codigo: true } } },
    });
    return perfil?.sector.codigo ?? null;
  }

  const empresaSector = await db.empresaSector.findFirst({
    where: { empresa: { userId: usuario.id } },
    select: { sector: { select: { codigo: true } } },
    orderBy: { id: "asc" },
  });
  return empresaSector?.sector.codigo ?? null;
}

/**
 * Id del sector propio (el suyo si es profesional, el primero de su empresa si
 * es empresa). Se usa al crear una publicación: toda publicación necesita un
 * sector, y el más razonable por defecto es el del autor.
 */
export async function obtenerSectorIdDeUsuario(usuario: UsuarioSesion): Promise<string | null> {
  if (usuario.tipoCuenta === "PROFESIONAL") {
    const perfil = await db.perfilProfesional.findUnique({
      where: { userId: usuario.id },
      select: { sectorId: true },
    });
    return perfil?.sectorId ?? null;
  }

  const empresaSector = await db.empresaSector.findFirst({
    where: { empresa: { userId: usuario.id } },
    select: { sectorId: true },
    orderBy: { id: "asc" },
  });
  return empresaSector?.sectorId ?? null;
}
