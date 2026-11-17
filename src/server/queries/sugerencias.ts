// Columna derecha de la portada: sugerencias del sector propio.
// El diferenciador del producto es el bloque 1 (búsquedas en las que encajo,
// con su porcentaje): se calcula siempre con `calcularEncaje`, nunca a mano.
import { calcularEncaje, type HabilidadBasica } from "@/lib/encaje";
import type { UsuarioSesion } from "@/server/auth/session";
import { db } from "@/server/db";

export type BusquedaSugerida = {
  id: string;
  titulo: string;
  empresaNombre: string;
  sectorCodigo: string;
  porcentaje: number | null;
};

export type FormadorSugerido = {
  perfilProfesionalId: string;
  nombre: string;
  titular: string;
  foto: string | null;
  sectorCodigo: string;
};

export type EmpresaSugerida = {
  id: string;
  nombre: string;
  foto: string | null;
  verificada: boolean;
  sectorCodigo: string | null;
};

export type Sugerencias = {
  busquedas: BusquedaSugerida[];
  formadores: FormadorSugerido[];
  empresas: EmpresaSugerida[];
};

const VACIAS: Sugerencias = { busquedas: [], formadores: [], empresas: [] };

/**
 * Sugerencias para la cuenta del visitante. El bloque de encaje solo tiene
 * sentido para cuentas de profesional (es a quien se le exigen habilidades);
 * una cuenta de empresa recibe listas vacías por ahora: es una simplificación
 * consciente para priorizar el bloque 1, que es el diferenciador del producto.
 */
export async function obtenerSugerencias(usuario: UsuarioSesion | null): Promise<Sugerencias> {
  if (!usuario || usuario.tipoCuenta !== "PROFESIONAL") return VACIAS;

  const perfil = await db.perfilProfesional.findUnique({
    where: { userId: usuario.id },
    select: {
      id: true,
      sectorId: true,
      habilidades: { select: { habilidad: { select: { id: true, nombre: true } } } },
      conexionesEnviadas: { select: { receptorId: true } },
      conexionesRecibidas: { select: { solicitanteId: true } },
      empresasSeguidas: { select: { empresaId: true } },
    },
  });
  if (!perfil) return VACIAS;

  const propias: HabilidadBasica[] = perfil.habilidades.map((h) => h.habilidad);
  const relacionadosIds = [
    perfil.id,
    ...perfil.conexionesEnviadas.map((c) => c.receptorId),
    ...perfil.conexionesRecibidas.map((c) => c.solicitanteId),
  ];
  const seguidasIds = perfil.empresasSeguidas.map((s) => s.empresaId);

  const [busquedasAbiertas, formadoresRaw, empresasRaw] = await Promise.all([
    db.busqueda.findMany({
      where: { sectorId: perfil.sectorId, estado: "ABIERTA" },
      select: {
        id: true,
        titulo: true,
        empresa: { select: { nombre: true } },
        sector: { select: { codigo: true } },
        habilidadesRequeridas: { select: { habilidad: { select: { id: true, nombre: true } } } },
      },
      take: 20,
    }),
    db.perfilProfesional.findMany({
      where: { sectorId: perfil.sectorId, id: { notIn: relacionadosIds } },
      select: {
        id: true,
        titular: true,
        foto: true,
        sector: { select: { codigo: true } },
        user: { select: { name: true, image: true } },
      },
      take: 5,
    }),
    db.empresa.findMany({
      where: { id: { notIn: seguidasIds }, sectores: { some: { sectorId: perfil.sectorId } } },
      select: {
        id: true,
        nombre: true,
        logo: true,
        verificada: true,
        sectores: { select: { sector: { select: { codigo: true } } }, take: 1 },
        user: { select: { image: true } },
      },
      take: 5,
    }),
  ]);

  const busquedas = busquedasAbiertas
    .map((b) => ({
      id: b.id,
      titulo: b.titulo,
      empresaNombre: b.empresa.nombre,
      sectorCodigo: b.sector.codigo,
      porcentaje: calcularEncaje(
        b.habilidadesRequeridas.map((h) => h.habilidad),
        propias,
      ).porcentaje,
    }))
    .sort((a, b) => (b.porcentaje ?? 0) - (a.porcentaje ?? 0))
    .slice(0, 5);

  const formadores: FormadorSugerido[] = formadoresRaw.map((f) => ({
    perfilProfesionalId: f.id,
    nombre: f.user.name,
    titular: f.titular,
    foto: f.foto ?? f.user.image,
    sectorCodigo: f.sector.codigo,
  }));

  const empresas: EmpresaSugerida[] = empresasRaw.map((e) => ({
    id: e.id,
    nombre: e.nombre,
    foto: e.logo ?? e.user.image,
    verificada: e.verificada,
    sectorCodigo: e.sectores[0]?.sector.codigo ?? null,
  }));

  return { busquedas, formadores, empresas };
}
