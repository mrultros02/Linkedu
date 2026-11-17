// Tarjeta de "mi perfil" en la columna izquierda de la portada.
// Las visitas solo se cuentan y se devuelven si el plan es PREMIUM
// (docs/producto.md): Mateo (gratuito) no debe verlas, Lucía (premium) sí.
import type { UsuarioSesion } from "@/server/auth/session";
import { db } from "@/server/db";

export type ResumenPerfilPropio =
  | {
      tipo: "PROFESIONAL";
      nombre: string;
      titular: string;
      foto: string | null;
      sectorCodigo: string;
      conexiones: number;
      visitas: number | null;
    }
  | {
      tipo: "EMPRESA";
      nombre: string;
      descripcion: string | null;
      foto: string | null;
      sectores: { codigo: string; nombre: string }[];
      verificada: boolean;
      visitas: number | null;
    };

export async function obtenerResumenPerfilPropio(
  usuario: UsuarioSesion,
): Promise<ResumenPerfilPropio | null> {
  if (usuario.tipoCuenta === "PROFESIONAL") {
    const perfil = await db.perfilProfesional.findUnique({
      where: { userId: usuario.id },
      select: { id: true, titular: true, foto: true, sector: { select: { codigo: true } } },
    });
    if (!perfil) return null;

    const conexiones = await db.conexion.count({
      where: { estado: "ACEPTADA", OR: [{ solicitanteId: perfil.id }, { receptorId: perfil.id }] },
    });
    const visitas =
      usuario.plan === "PREMIUM"
        ? await db.visitaPerfil.count({ where: { perfilProfesionalId: perfil.id } })
        : null;

    return {
      tipo: "PROFESIONAL",
      nombre: usuario.name,
      titular: perfil.titular,
      foto: perfil.foto ?? usuario.image,
      sectorCodigo: perfil.sector.codigo,
      conexiones,
      visitas,
    };
  }

  const empresa = await db.empresa.findUnique({
    where: { userId: usuario.id },
    select: {
      id: true,
      nombre: true,
      descripcion: true,
      logo: true,
      verificada: true,
      sectores: { select: { sector: { select: { codigo: true, nombre: true } } } },
    },
  });
  if (!empresa) return null;

  const visitas =
    usuario.plan === "PREMIUM" ? await db.visitaPerfil.count({ where: { empresaId: empresa.id } }) : null;

  return {
    tipo: "EMPRESA",
    nombre: empresa.nombre,
    descripcion: empresa.descripcion,
    foto: empresa.logo ?? usuario.image,
    sectores: empresa.sectores.map((s) => s.sector),
    verificada: empresa.verificada,
    visitas,
  };
}
