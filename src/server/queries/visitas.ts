// "Quién ha visto tu perfil" (docs/producto.md).
//
// El premium solo existe para las cuentas de EMPRESA: un profesional ve la
// lista siempre, aunque su plan sea gratuito. Los formadores son el lado que
// hay que llenar primero y esta lista era su única función de pago.
//
// Dato personal (skill rgpd-privacidad): esta tabla solo se lee para
// enseñársela al DUEÑO del perfil visitado. Nadie puede consultar las visitas
// de otra persona.
import type { UsuarioSesion } from "@/server/auth/session";
import { db } from "@/server/db";

export type VisitanteDePerfil = {
  userId: string;
  nombre: string;
  foto: string | null;
  tipoCuenta: "PROFESIONAL" | "EMPRESA";
  verificada: boolean;
  /** Titular del profesional, o descripción corta de la empresa. */
  detalle: string | null;
  sectorCodigo: string | null;
  rutaPerfil: string | null;
};

export type VisitaRecibida = {
  id: string;
  creadoEn: Date;
  visitante: VisitanteDePerfil;
};

export type VisitasAMiPerfil =
  /** La lista completa: cualquier profesional, y la empresa premium. */
  | { tipo: "lista"; visitas: VisitaRecibida[] }
  /** Solo le pasa a una EMPRESA gratuita: se le explica qué se pierde. */
  | { tipo: "sin-premium" }
  /** La cuenta no tiene todavía fila de perfil o de empresa. */
  | { tipo: "sin-perfil" };

/** Cuántas visitas se listan. No hay paginación: es una lista corta por naturaleza. */
const TOPE = 50;

const SELECT_VISITANTE = {
  id: true,
  name: true,
  image: true,
  tipoCuenta: true,
  perfilProfesional: {
    select: { id: true, foto: true, titular: true, sector: { select: { codigo: true } } },
  },
  empresa: {
    select: {
      id: true,
      logo: true,
      descripcion: true,
      verificada: true,
      sectores: { select: { sector: { select: { codigo: true } } }, take: 1 },
    },
  },
} as const;

type FilaVisitante = {
  id: string;
  name: string;
  image: string | null;
  tipoCuenta: string;
  perfilProfesional: { id: string; foto: string | null; titular: string; sector: { codigo: string } } | null;
  empresa: {
    id: string;
    logo: string | null;
    descripcion: string | null;
    verificada: boolean;
    sectores: { sector: { codigo: string } }[];
  } | null;
};

function aVisitante(fila: FilaVisitante): VisitanteDePerfil {
  const esEmpresa = fila.tipoCuenta === "EMPRESA";

  return {
    userId: fila.id,
    nombre: fila.name,
    foto: (esEmpresa ? fila.empresa?.logo : fila.perfilProfesional?.foto) ?? fila.image,
    tipoCuenta: esEmpresa ? "EMPRESA" : "PROFESIONAL",
    verificada: fila.empresa?.verificada ?? false,
    detalle: esEmpresa ? fila.empresa?.descripcion ?? null : fila.perfilProfesional?.titular ?? null,
    sectorCodigo: esEmpresa
      ? fila.empresa?.sectores[0]?.sector.codigo ?? null
      : fila.perfilProfesional?.sector.codigo ?? null,
    rutaPerfil: esEmpresa
      ? fila.empresa
        ? `/empresa/${fila.empresa.id}`
        : null
      : fila.perfilProfesional
        ? `/perfil/${fila.perfilProfesional.id}`
        : null,
  };
}

/**
 * Quién ha visitado MI perfil. El tipo de cuenta y el plan se comprueban aquí,
 * con el valor de la sesión (nunca con lo que diga el cliente), y si no hay
 * derecho a la lista ni siquiera se consulta la tabla: lo que no se lee no se
 * puede filtrar mal al pintar.
 *
 * Se listan todas las visitas, también las de quien tiene el perfil en
 * privado: esa persona ha entrado en tu perfil por voluntad propia, y la
 * visibilidad decide quién te encuentra en un listado, no si puedes saber
 * quién ha venido a verte. Su perfil, al abrirlo, sigue con su propia regla.
 */
export async function listarVisitasAMiPerfil(usuario: UsuarioSesion): Promise<VisitasAMiPerfil> {
  // Para un profesional la lista es gratuita; a una empresa se le pide premium.
  if (usuario.tipoCuenta === "EMPRESA" && usuario.plan !== "PREMIUM") {
    return { tipo: "sin-premium" };
  }

  const donde =
    usuario.tipoCuenta === "PROFESIONAL"
      ? await db.perfilProfesional
          .findUnique({ where: { userId: usuario.id }, select: { id: true } })
          .then((perfil) => (perfil ? { perfilProfesionalId: perfil.id } : null))
      : await db.empresa
          .findUnique({ where: { userId: usuario.id }, select: { id: true } })
          .then((empresa) => (empresa ? { empresaId: empresa.id } : null));

  if (!donde) return { tipo: "sin-perfil" };

  const filas = await db.visitaPerfil.findMany({
    where: donde,
    orderBy: { creadoEn: "desc" },
    take: TOPE,
    select: { id: true, creadoEn: true, visitante: { select: SELECT_VISITANTE } },
  });

  return {
    tipo: "lista",
    visitas: filas.map((fila) => ({
      id: fila.id,
      creadoEn: fila.creadoEn,
      visitante: aVisitante(fila.visitante),
    })),
  };
}
