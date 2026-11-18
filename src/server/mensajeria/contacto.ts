// Reúne los hechos que necesita la regla de permisos de mensajería y aplica
// también el límite mensual. La regla en sí es pura y vive en
// `src/lib/mensajeria-permisos.ts`; aquí solo se consulta la base de datos.
import {
  inicioDelMes,
  LIMITE_CONVERSACIONES,
  puedeIniciarConversacion,
  quedanConversaciones,
  type Permiso,
  type RelacionesContacto,
} from "@/lib/mensajeria-permisos";
import type { TipoCuenta, Plan } from "@/schemas/cuentas";
import type { UsuarioSesion } from "@/server/auth/session";
import { db } from "@/server/db";

/** Una de las dos partes de una conversación, con sus ids de dominio. */
export type Parte = {
  userId: string;
  nombre: string;
  tipoCuenta: TipoCuenta;
  plan: Plan;
  /** Solo una de las dos, según el tipo de cuenta. */
  perfilProfesionalId: string | null;
  empresaId: string | null;
  verificada: boolean;
};

export async function cargarParte(userId: string): Promise<Parte | null> {
  const fila = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      tipoCuenta: true,
      plan: true,
      perfilProfesional: { select: { id: true } },
      empresa: { select: { id: true, verificada: true } },
    },
  });
  if (!fila) return null;

  return {
    userId: fila.id,
    nombre: fila.name,
    tipoCuenta: fila.tipoCuenta as TipoCuenta,
    plan: (fila.plan as Plan) ?? "GRATUITO",
    perfilProfesionalId: fila.perfilProfesional?.id ?? null,
    empresaId: fila.empresa?.id ?? null,
    verificada: fila.empresa?.verificada ?? false,
  };
}

const SIN_RELACION: RelacionesContacto = {
  conexionAceptada: false,
  sigueAlDestinatario: false,
  hayPostulacion: false,
  alianzaAceptada: false,
  destinatarioSigueAQuienEscribe: false,
};

/** Par ordenado, como lo guardan `Conexion` y `Alianza` (prisma/schema.prisma). */
function parOrdenado(a: string, b: string): string {
  return a < b ? `${a}_${b}` : `${b}_${a}`;
}

/** Los hechos de la tabla de permisos, para esta pareja y en esta dirección. */
export async function reunirRelaciones(quienEscribe: Parte, destinatario: Parte): Promise<RelacionesContacto> {
  if (quienEscribe.tipoCuenta === "PROFESIONAL" && destinatario.tipoCuenta === "PROFESIONAL") {
    if (!quienEscribe.perfilProfesionalId || !destinatario.perfilProfesionalId) return SIN_RELACION;
    const conexion = await db.conexion.findUnique({
      where: { parOrdenado: parOrdenado(quienEscribe.perfilProfesionalId, destinatario.perfilProfesionalId) },
      select: { estado: true },
    });
    return { ...SIN_RELACION, conexionAceptada: conexion?.estado === "ACEPTADA" };
  }

  if (quienEscribe.tipoCuenta === "EMPRESA" && destinatario.tipoCuenta === "EMPRESA") {
    if (!quienEscribe.empresaId || !destinatario.empresaId) return SIN_RELACION;
    const [alianza, seguimiento] = await Promise.all([
      db.alianza.findUnique({
        where: { parOrdenado: parOrdenado(quienEscribe.empresaId, destinatario.empresaId) },
        select: { estado: true },
      }),
      db.seguimientoEntreEmpresas.findUnique({
        where: {
          seguidoraId_seguidaId: { seguidoraId: quienEscribe.empresaId, seguidaId: destinatario.empresaId },
        },
        select: { id: true },
      }),
    ]);
    return {
      ...SIN_RELACION,
      alianzaAceptada: alianza?.estado === "ACEPTADA",
      sigueAlDestinatario: seguimiento != null,
    };
  }

  // Pareja empresa-profesional, en cualquiera de las dos direcciones.
  const profesional = quienEscribe.tipoCuenta === "PROFESIONAL" ? quienEscribe : destinatario;
  const empresa = quienEscribe.tipoCuenta === "EMPRESA" ? quienEscribe : destinatario;
  if (!profesional.perfilProfesionalId || !empresa.empresaId) return SIN_RELACION;

  const [postulacion, seguimiento] = await Promise.all([
    db.postulacion.findFirst({
      where: {
        perfilProfesionalId: profesional.perfilProfesionalId,
        busqueda: { empresaId: empresa.empresaId },
      },
      select: { id: true },
    }),
    db.seguimientoEmpresa.findUnique({
      where: {
        profesionalId_empresaId: {
          profesionalId: profesional.perfilProfesionalId,
          empresaId: empresa.empresaId,
        },
      },
      select: { id: true },
    }),
  ]);

  const sigue = seguimiento != null;
  return {
    ...SIN_RELACION,
    hayPostulacion: postulacion != null,
    // "Sigue al destinatario" solo puede darlo el profesional: a un
    // profesional no se le sigue, se conecta con él.
    sigueAlDestinatario: quienEscribe.tipoCuenta === "PROFESIONAL" && sigue,
    destinatarioSigueAQuienEscribe: quienEscribe.tipoCuenta === "EMPRESA" && sigue,
  };
}

/** Conversaciones nuevas que esta empresa ya ha gastado del límite este mes. */
export async function conversacionesUsadasEsteMes(empresaId: string, ahora = new Date()): Promise<number> {
  return db.conversacion.count({
    where: {
      iniciadaPorEmpresaId: empresaId,
      cuentaParaLimite: true,
      creadoEn: { gte: inicioDelMes(ahora) },
    },
  });
}

export type ResultadoContacto =
  | { permitido: true; cuentaParaLimite: boolean; destinatario: Parte }
  | { permitido: false; motivo: string; destinatario: Parte | null };

/**
 * Permiso completo para ABRIR una conversación nueva: la regla de producto
 * más el límite mensual de la empresa. Si ya existe una conversación con esa
 * persona no hace falta pasar por aquí: responder siempre se puede.
 */
export async function comprobarContacto(
  usuario: UsuarioSesion,
  destinatarioUserId: string,
): Promise<ResultadoContacto> {
  if (destinatarioUserId === usuario.id) {
    return { permitido: false, motivo: "No puedes escribirte a ti mismo.", destinatario: null };
  }

  const [quienEscribe, destinatario] = await Promise.all([
    cargarParte(usuario.id),
    cargarParte(destinatarioUserId),
  ]);
  if (!quienEscribe || !destinatario) {
    return { permitido: false, motivo: "Esa cuenta ya no existe.", destinatario: null };
  }

  const relaciones = await reunirRelaciones(quienEscribe, destinatario);
  const permiso: Permiso = puedeIniciarConversacion(
    { tipoCuenta: quienEscribe.tipoCuenta, verificada: quienEscribe.verificada },
    { tipoCuenta: destinatario.tipoCuenta },
    relaciones,
  );

  if (!permiso.permitido) return { permitido: false, motivo: permiso.motivo, destinatario };

  if (permiso.cuentaParaLimite && quienEscribe.empresaId) {
    const usadas = await conversacionesUsadasEsteMes(quienEscribe.empresaId);
    if (!quedanConversaciones(quienEscribe.plan, usadas)) {
      return {
        permitido: false,
        motivo: `Has llegado a tu límite de ${LIMITE_CONVERSACIONES[quienEscribe.plan]} conversaciones nuevas este mes. Puedes seguir respondiendo a las que ya tienes.`,
        destinatario,
      };
    }
  }

  return { permitido: true, cuentaParaLimite: permiso.cuentaParaLimite, destinatario };
}

export type EstadoContacto = {
  /** Si se puede pulsar "Escribir" ahora mismo. */
  puedeEscribir: boolean;
  /** Por qué no, en una frase que se le puede enseñar a la persona. */
  motivo: string | null;
  /** Id de la conversación que ya existe con esa persona, si la hay. */
  conversacionExistente: string | null;
};

const NO_APLICA: EstadoContacto = { puedeEscribir: false, motivo: null, conversacionExistente: null };

/**
 * Lo que necesita un botón "Escribir" para decidir qué pintar. Si ya existe
 * conversación, se puede escribir siempre: responder no pasa por los permisos
 * de apertura (docs/producto.md).
 */
export async function estadoContacto(
  usuario: UsuarioSesion,
  destinatarioUserId: string,
): Promise<EstadoContacto> {
  if (destinatarioUserId === usuario.id) return NO_APLICA;

  const existente = await db.conversacion.findFirst({
    where: {
      AND: [
        { participantes: { some: { usuarioId: usuario.id } } },
        { participantes: { some: { usuarioId: destinatarioUserId } } },
      ],
    },
    select: { id: true },
  });
  if (existente) {
    return { puedeEscribir: true, motivo: null, conversacionExistente: existente.id };
  }

  const contacto = await comprobarContacto(usuario, destinatarioUserId);
  return contacto.permitido
    ? { puedeEscribir: true, motivo: null, conversacionExistente: null }
    : { puedeEscribir: false, motivo: contacto.motivo, conversacionExistente: null };
}
