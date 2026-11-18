// Lo que necesita el formulario de edición: los valores actuales y las
// opciones entre las que elegir. Solo del propio perfil: `exigirUsuario` ya
// ha dicho quién es, y aquí nunca se lee el de otra persona.
import type { CodigoSector } from "@/lib/sectores";
import type { UsuarioSesion } from "@/server/auth/session";
import { db } from "@/server/db";
import { listarHabilidades, type HabilidadDisponible } from "@/server/queries/habilidades";
import { listarSectores, type SectorDisponible } from "@/server/queries/sectores";

export type HabilidadElegible = HabilidadDisponible & {
  /** El nivel que tiene ahora, o null si no la tiene. */
  nivel: string | null;
};

export type EdicionProfesional = {
  tipo: "PROFESIONAL";
  perfilId: string;
  titular: string;
  resumen: string | null;
  ubicacion: string | null;
  sectorId: string;
  disponibilidad: string;
  visibilidad: string;
  sectores: SectorDisponible[];
  /**
   * Las habilidades de su sector, más las que ya tenga de otros sectores: si
   * alguien cambia de sector, lo que ya había declarado sigue a la vista y se
   * puede quitar a mano, en vez de desaparecer sin avisar.
   */
  habilidades: HabilidadElegible[];
};

export type EdicionEmpresa = {
  tipo: "EMPRESA";
  empresaId: string;
  nombre: string;
  descripcion: string | null;
  web: string;
  verificada: boolean;
  dominioVerificado: string | null;
  sectorIds: string[];
  sectores: SectorDisponible[];
};

export type Edicion = EdicionProfesional | EdicionEmpresa;

export async function obtenerEdicionDePerfil(usuario: UsuarioSesion): Promise<Edicion | null> {
  return usuario.tipoCuenta === "PROFESIONAL" ? edicionProfesional(usuario) : edicionEmpresa(usuario);
}

async function edicionProfesional(usuario: UsuarioSesion): Promise<EdicionProfesional | null> {
  const perfil = await db.perfilProfesional.findUnique({
    where: { userId: usuario.id },
    select: {
      id: true,
      titular: true,
      resumen: true,
      ubicacion: true,
      sectorId: true,
      disponibilidad: true,
      visibilidad: true,
      sector: { select: { codigo: true } },
      habilidades: {
        select: { nivel: true, habilidad: { select: { id: true, codigo: true, nombre: true } } },
      },
    },
  });
  if (!perfil) return null;

  const [sectores, deSuSector] = await Promise.all([
    listarSectores(),
    listarHabilidades(perfil.sector.codigo as CodigoSector),
  ]);

  const nivelPorId = new Map(perfil.habilidades.map((h) => [h.habilidad.id, h.nivel as string]));

  const elegibles: HabilidadElegible[] = deSuSector.map((habilidad) => ({
    ...habilidad,
    nivel: nivelPorId.get(habilidad.id) ?? null,
  }));

  // Las que tiene y no son de su sector, al final: se pueden quitar, no añadir más.
  const yaListadas = new Set(elegibles.map((h) => h.id));
  for (const suya of perfil.habilidades) {
    if (yaListadas.has(suya.habilidad.id)) continue;
    elegibles.push({ ...suya.habilidad, nivel: suya.nivel as string });
  }

  return {
    tipo: "PROFESIONAL",
    perfilId: perfil.id,
    titular: perfil.titular,
    resumen: perfil.resumen,
    ubicacion: perfil.ubicacion,
    sectorId: perfil.sectorId,
    disponibilidad: perfil.disponibilidad,
    visibilidad: perfil.visibilidad,
    sectores,
    habilidades: elegibles,
  };
}

async function edicionEmpresa(usuario: UsuarioSesion): Promise<EdicionEmpresa | null> {
  const empresa = await db.empresa.findUnique({
    where: { userId: usuario.id },
    select: {
      id: true,
      nombre: true,
      descripcion: true,
      web: true,
      verificada: true,
      dominioVerificado: true,
      sectores: { select: { sectorId: true } },
    },
  });
  if (!empresa) return null;

  return {
    tipo: "EMPRESA",
    empresaId: empresa.id,
    nombre: empresa.nombre,
    descripcion: empresa.descripcion,
    web: empresa.web,
    verificada: empresa.verificada,
    dominioVerificado: empresa.dominioVerificado,
    sectorIds: empresa.sectores.map((s) => s.sectorId),
    sectores: await listarSectores(),
  };
}
