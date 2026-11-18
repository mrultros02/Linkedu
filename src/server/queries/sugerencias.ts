// Columna derecha de la portada: sugerencias del sector propio.
// Para un profesional, el bloque 1 (búsquedas en las que encajo, con su
// porcentaje) es el diferenciador del producto y va primero; se calcula
// siempre con `calcularEncaje`, nunca a mano.
// Para una empresa no hay bloque de encaje —a una empresa no se le exigen
// habilidades—, pero sí lo que vino a buscar: formadores de su sector.
import { calcularEncaje, type HabilidadBasica } from "@/lib/encaje";
import type { UsuarioSesion } from "@/server/auth/session";
import { db } from "@/server/db";
import { visibilidadesPermitidas } from "@/server/queries/visibilidad";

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
  /**
   * Si quien mira puede conectar y seguir desde aquí. Solo las cuentas de
   * profesional: conectar es entre profesionales y seguir empresas es cosa
   * suya (`src/server/actions/relaciones.ts`). Una empresa ve las mismas
   * listas sin botones; su acción natural, escribir, llega con la mensajería.
   */
  conAcciones: boolean;
};

const VACIAS: Sugerencias = { busquedas: [], formadores: [], empresas: [], conAcciones: false };

/** Cuántas se sugieren de cada cosa: es una columna lateral, no un listado. */
const POR_BLOQUE = 5;

export async function obtenerSugerencias(usuario: UsuarioSesion | null): Promise<Sugerencias> {
  if (!usuario) return VACIAS;
  return usuario.tipoCuenta === "PROFESIONAL"
    ? sugerenciasDeProfesional(usuario)
    : sugerenciasDeEmpresa(usuario);
}

async function sugerenciasDeProfesional(usuario: UsuarioSesion): Promise<Sugerencias> {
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
  const visibilidades = await visibilidadesPermitidas({ tipo: "usuario", usuario });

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
      where: {
        sectorId: perfil.sectorId,
        id: { notIn: relacionadosIds },
        visibilidad: { in: visibilidades },
      },
      select: {
        id: true,
        titular: true,
        foto: true,
        sector: { select: { codigo: true } },
        user: { select: { name: true, image: true } },
      },
      take: POR_BLOQUE,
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
      take: POR_BLOQUE,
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
    .slice(0, POR_BLOQUE);

  return {
    busquedas,
    formadores: formadoresRaw.map(mapearFormador),
    empresas: empresasRaw.map(mapearEmpresa),
    conAcciones: true,
  };
}

/**
 * Una empresa ve formadores de sus sectores (es a lo que viene) y otras
 * empresas de su sector a las que todavía no sigue. Sin bloque de encaje:
 * el encaje mide cuánto cumple un profesional lo que pide una empresa, así
 * que no tiene sentido aplicado a la empresa misma.
 */
async function sugerenciasDeEmpresa(usuario: UsuarioSesion): Promise<Sugerencias> {
  const empresa = await db.empresa.findUnique({
    where: { userId: usuario.id },
    select: {
      id: true,
      sectores: { select: { sectorId: true } },
      siguiendo: { select: { seguidaId: true } },
    },
  });
  if (!empresa) return VACIAS;

  const sectorIds = empresa.sectores.map((s) => s.sectorId);
  if (sectorIds.length === 0) return VACIAS;

  const yaSeguidas = [empresa.id, ...empresa.siguiendo.map((s) => s.seguidaId)];
  const visibilidades = await visibilidadesPermitidas({ tipo: "usuario", usuario });

  const [formadoresRaw, empresasRaw] = await Promise.all([
    db.perfilProfesional.findMany({
      where: { sectorId: { in: sectorIds }, visibilidad: { in: visibilidades } },
      select: {
        id: true,
        titular: true,
        foto: true,
        sector: { select: { codigo: true } },
        user: { select: { name: true, image: true } },
      },
      orderBy: { user: { name: "asc" } },
      take: POR_BLOQUE,
    }),
    db.empresa.findMany({
      where: { id: { notIn: yaSeguidas }, sectores: { some: { sectorId: { in: sectorIds } } } },
      select: {
        id: true,
        nombre: true,
        logo: true,
        verificada: true,
        sectores: { select: { sector: { select: { codigo: true } } }, take: 1 },
        user: { select: { image: true } },
      },
      take: POR_BLOQUE,
    }),
  ]);

  return {
    busquedas: [],
    formadores: formadoresRaw.map(mapearFormador),
    empresas: empresasRaw.map(mapearEmpresa),
    conAcciones: false,
  };
}

function mapearFormador(fila: {
  id: string;
  titular: string;
  foto: string | null;
  sector: { codigo: string };
  user: { name: string; image: string | null };
}): FormadorSugerido {
  return {
    perfilProfesionalId: fila.id,
    nombre: fila.user.name,
    titular: fila.titular,
    foto: fila.foto ?? fila.user.image,
    sectorCodigo: fila.sector.codigo,
  };
}

function mapearEmpresa(fila: {
  id: string;
  nombre: string;
  logo: string | null;
  verificada: boolean;
  sectores: { sector: { codigo: string } }[];
  user: { image: string | null };
}): EmpresaSugerida {
  return {
    id: fila.id,
    nombre: fila.nombre,
    foto: fila.logo ?? fila.user.image,
    verificada: fila.verificada,
    sectorCodigo: fila.sectores[0]?.sector.codigo ?? null,
  };
}
