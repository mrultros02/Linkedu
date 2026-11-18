// Lectura de la mensajería. Todo pasa por "¿soy participante?": una
// conversación solo la ve quien está dentro, nunca por adivinar su id.
import type { UsuarioSesion } from "@/server/auth/session";
import { db } from "@/server/db";

/** Con quién hablo: lo que hace falta para pintar la cabecera y enlazar su perfil. */
export type Interlocutor = {
  userId: string;
  nombre: string;
  foto: string | null;
  tipoCuenta: "PROFESIONAL" | "EMPRESA";
  verificada: boolean;
  sectorCodigo: string | null;
  /** /perfil/[id] o /empresa/[id]. Null si la cuenta no tiene fila de dominio. */
  rutaPerfil: string | null;
};

export type ResumenConversacion = {
  id: string;
  interlocutor: Interlocutor;
  ultimoMensaje: { contenido: string; creadoEn: Date; mio: boolean } | null;
  sinLeer: number;
};

export type MensajeDetalle = {
  id: string;
  contenido: string;
  creadoEn: Date;
  mio: boolean;
};

export type Conversacion = {
  id: string;
  interlocutor: Interlocutor;
  mensajes: MensajeDetalle[];
};

/** Tope de mensajes que se traen de un hilo. Sin "ver más" todavía. */
const TOPE_MENSAJES = 100;

type FilaUsuario = {
  id: string;
  name: string;
  image: string | null;
  tipoCuenta: string;
  perfilProfesional: { id: string; foto: string | null; sector: { codigo: string } } | null;
  empresa: { id: string; logo: string | null; verificada: boolean; sectores: { sector: { codigo: string } }[] } | null;
};

const SELECT_USUARIO = {
  id: true,
  name: true,
  image: true,
  tipoCuenta: true,
  perfilProfesional: { select: { id: true, foto: true, sector: { select: { codigo: true } } } },
  empresa: {
    select: {
      id: true,
      logo: true,
      verificada: true,
      sectores: { select: { sector: { select: { codigo: true } } }, take: 1 },
    },
  },
} as const;

function aInterlocutor(fila: FilaUsuario): Interlocutor {
  const esEmpresa = fila.tipoCuenta === "EMPRESA";
  return {
    userId: fila.id,
    nombre: fila.name,
    foto: (esEmpresa ? fila.empresa?.logo : fila.perfilProfesional?.foto) ?? fila.image,
    tipoCuenta: esEmpresa ? "EMPRESA" : "PROFESIONAL",
    verificada: fila.empresa?.verificada ?? false,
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

/** Mis conversaciones, la del último mensaje primero. */
export async function listarConversaciones(usuario: UsuarioSesion): Promise<ResumenConversacion[]> {
  const filas = await db.conversacion.findMany({
    where: { participantes: { some: { usuarioId: usuario.id } } },
    orderBy: { ultimoMensajeEn: "desc" },
    take: 50,
    select: {
      id: true,
      participantes: { select: { usuario: { select: SELECT_USUARIO } } },
      mensajes: {
        orderBy: { creadoEn: "desc" },
        take: 1,
        select: { contenido: true, creadoEn: true, autorId: true },
      },
      _count: {
        select: { mensajes: { where: { autorId: { not: usuario.id }, leidoEn: null } } },
      },
    },
  });

  return filas.flatMap((fila) => {
    const otro = fila.participantes.find((p) => p.usuario.id !== usuario.id)?.usuario;
    // Una conversación sin el otro participante no es mostrable (solo pasaría
    // si se borrase esa cuenta); se omite en vez de pintar una fila rota.
    if (!otro) return [];

    const ultimo = fila.mensajes[0];
    return [
      {
        id: fila.id,
        interlocutor: aInterlocutor(otro),
        ultimoMensaje: ultimo
          ? { contenido: ultimo.contenido, creadoEn: ultimo.creadoEn, mio: ultimo.autorId === usuario.id }
          : null,
        sinLeer: fila._count.mensajes,
      },
    ];
  });
}

/** Cuántas conversaciones tienen algo sin leer. Para el aviso de la barra. */
export async function contarConversacionesSinLeer(usuario: UsuarioSesion): Promise<number> {
  return db.conversacion.count({
    where: {
      participantes: { some: { usuarioId: usuario.id } },
      mensajes: { some: { autorId: { not: usuario.id }, leidoEn: null } },
    },
  });
}

/** Un hilo, solo si quien mira es participante. `null` si no lo es o no existe. */
export async function obtenerConversacion(
  id: string,
  usuario: UsuarioSesion,
): Promise<Conversacion | null> {
  const fila = await db.conversacion.findFirst({
    where: { id, participantes: { some: { usuarioId: usuario.id } } },
    select: {
      id: true,
      participantes: { select: { usuario: { select: SELECT_USUARIO } } },
      mensajes: {
        orderBy: { creadoEn: "asc" },
        take: TOPE_MENSAJES,
        select: { id: true, contenido: true, creadoEn: true, autorId: true },
      },
    },
  });
  if (!fila) return null;

  const otro = fila.participantes.find((p) => p.usuario.id !== usuario.id)?.usuario;
  if (!otro) return null;

  return {
    id: fila.id,
    interlocutor: aInterlocutor(otro),
    mensajes: fila.mensajes.map((m) => ({
      id: m.id,
      contenido: m.contenido,
      creadoEn: m.creadoEn,
      mio: m.autorId === usuario.id,
    })),
  };
}

/** Marca como leídos los mensajes del otro. Se llama al abrir el hilo. */
export async function marcarLeidos(conversacionId: string, usuario: UsuarioSesion): Promise<void> {
  await db.mensaje.updateMany({
    where: { conversacionId, autorId: { not: usuario.id }, leidoEn: null },
    data: { leidoEn: new Date() },
  });
}

/** La conversación que ya exista entre estas dos personas, si la hay. */
export async function buscarConversacionCon(
  usuario: UsuarioSesion,
  otroUserId: string,
): Promise<string | null> {
  const fila = await db.conversacion.findFirst({
    where: {
      AND: [
        { participantes: { some: { usuarioId: usuario.id } } },
        { participantes: { some: { usuarioId: otroUserId } } },
      ],
    },
    select: { id: true },
  });
  return fila?.id ?? null;
}

/**
 * Con cuáles de estas personas ya tengo conversación. Una sola consulta para
 * toda una lista, para que un listado no haga una consulta por fila.
 * Devuelve: id de la otra persona → id de la conversación.
 */
export async function conversacionesCon(
  usuario: UsuarioSesion,
  otrosUserIds: string[],
): Promise<Map<string, string>> {
  if (otrosUserIds.length === 0) return new Map();

  const filas = await db.conversacion.findMany({
    where: {
      AND: [
        { participantes: { some: { usuarioId: usuario.id } } },
        { participantes: { some: { usuarioId: { in: otrosUserIds } } } },
      ],
    },
    select: { id: true, participantes: { select: { usuarioId: true } } },
  });

  const buscados = new Set(otrosUserIds);
  const porUsuario = new Map<string, string>();
  for (const fila of filas) {
    const otro = fila.participantes.find((p) => p.usuarioId !== usuario.id && buscados.has(p.usuarioId));
    if (otro) porUsuario.set(otro.usuarioId, fila.id);
  }
  return porUsuario;
}
