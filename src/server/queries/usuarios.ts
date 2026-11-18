// Lecturas pequeñas sobre el usuario de la sesión, reutilizables por varias
// pantallas (portada, perfil...).
import type { UsuarioSesion } from "@/server/auth/session";
import { db } from "@/server/db";

/** Lo que la barra superior necesita de quien ha iniciado sesión. */
export type IdentidadDeBarra = {
  /** Para teñir el avatar con el color del sector. */
  sectorCodigo: string | null;
  /** Logotipo o foto a mostrar; null para que salgan las iniciales. */
  foto: string | null;
};

const SIN_IDENTIDAD: IdentidadDeBarra = { sectorCodigo: null, foto: null };

/**
 * Sector y avatar de la barra superior, en una sola lectura.
 *
 * La imagen sale de donde vive de verdad —`Empresa.logo` o
 * `PerfilProfesional.foto`—, **no de `User.image`**, que el registro no
 * rellena: mientras la barra pintaba `User.image` era el único sitio de la
 * aplicación donde una cuenta con logotipo o retrato seguía viéndose con sus
 * iniciales. Quien no tiene imagen sigue con ellas, que es lo correcto.
 */
export async function obtenerIdentidadDeBarra(
  usuario: UsuarioSesion | null,
): Promise<IdentidadDeBarra> {
  if (!usuario) return SIN_IDENTIDAD;

  if (usuario.tipoCuenta === "PROFESIONAL") {
    const perfil = await db.perfilProfesional.findUnique({
      where: { userId: usuario.id },
      select: { foto: true, sector: { select: { codigo: true } } },
    });
    return {
      sectorCodigo: perfil?.sector.codigo ?? null,
      foto: perfil?.foto ?? usuario.image,
    };
  }

  const empresa = await db.empresa.findUnique({
    where: { userId: usuario.id },
    select: {
      logo: true,
      sectores: { select: { sector: { select: { codigo: true } } }, orderBy: { id: "asc" }, take: 1 },
    },
  });
  if (!empresa) return { ...SIN_IDENTIDAD, foto: usuario.image };

  return {
    sectorCodigo: empresa.sectores[0]?.sector.codigo ?? null,
    foto: empresa.logo ?? usuario.image,
  };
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
