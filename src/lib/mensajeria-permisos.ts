// Quién puede escribir a quién, y qué cuenta para el límite mensual
// (docs/producto.md, tabla "Quién puede escribir a quién").
//
// Es una función PURA: recibe los hechos ya consultados y decide. Así la
// regla —que es la parte delicada de la mensajería— se prueba entera sin
// base de datos, y quien la lea ve la tabla de producto en un solo sitio.
// Quien reúne los hechos es `src/server/mensajeria/relaciones.ts`.
import type { Plan, TipoCuenta } from "@/schemas/cuentas";

/** Límite de conversaciones NUEVAS al mes de una empresa (docs/producto.md). */
export const LIMITE_CONVERSACIONES: Record<Plan, number> = {
  GRATUITO: 15,
  PREMIUM: 100,
};

export type QuienEscribe = {
  tipoCuenta: TipoCuenta;
  /** Solo tiene sentido para una cuenta de empresa. */
  verificada: boolean;
};

/** Hechos sobre la relación entre quien escribe y el destinatario. */
export type RelacionesContacto = {
  /** Entre dos profesionales: conexión mutua aceptada. */
  conexionAceptada: boolean;
  /** Quien escribe sigue al destinatario (profesional→empresa o empresa→empresa). */
  sigueAlDestinatario: boolean;
  /** El profesional de la pareja se ha postulado a una búsqueda de la empresa de la pareja. */
  hayPostulacion: boolean;
  /** Entre dos empresas: alianza aceptada. */
  alianzaAceptada: boolean;
  /** El profesional destinatario sigue a la empresa que escribe. Solo afecta al límite. */
  destinatarioSigueAQuienEscribe: boolean;
};

export type Permiso =
  | { permitido: true; cuentaParaLimite: boolean }
  | { permitido: false; motivo: string };

/**
 * ¿Puede `quienEscribe` abrir una conversación nueva con `destinatario`?
 * Responder a una conversación que ya existe no pasa por aquí: para eso basta
 * con ser participante (docs/producto.md: "responder siempre se puede").
 */
export function puedeIniciarConversacion(
  quienEscribe: QuienEscribe,
  destinatario: { tipoCuenta: TipoCuenta },
  relaciones: RelacionesContacto,
): Permiso {
  if (quienEscribe.tipoCuenta === "PROFESIONAL" && destinatario.tipoCuenta === "PROFESIONAL") {
    return relaciones.conexionAceptada
      ? { permitido: true, cuentaParaLimite: false }
      : { permitido: false, motivo: "Conecta con esta persona para poder escribirle." };
  }

  if (quienEscribe.tipoCuenta === "PROFESIONAL" && destinatario.tipoCuenta === "EMPRESA") {
    return relaciones.sigueAlDestinatario || relaciones.hayPostulacion
      ? { permitido: true, cuentaParaLimite: false }
      : {
          permitido: false,
          motivo: "Sigue a esta empresa o postúlate a una de sus búsquedas para poder escribirle.",
        };
  }

  if (quienEscribe.tipoCuenta === "EMPRESA" && destinatario.tipoCuenta === "EMPRESA") {
    return relaciones.alianzaAceptada || relaciones.sigueAlDestinatario
      ? { permitido: true, cuentaParaLimite: false }
      : {
          permitido: false,
          motivo: "Sigue a esta empresa o estableced una alianza para poder escribirle.",
        };
  }

  // Empresa → profesional.
  if (!quienEscribe.verificada) {
    return relaciones.hayPostulacion
      ? { permitido: true, cuentaParaLimite: false }
      : {
          permitido: false,
          motivo:
            "Verifica tu empresa para escribir a formadores. Mientras tanto puedes escribir a quien se postule a tus búsquedas.",
        };
  }

  // Verificada: puede escribir a cualquiera, pero solo cuenta para el límite
  // si no había ninguna relación previa.
  const hayRelacion = relaciones.hayPostulacion || relaciones.destinatarioSigueAQuienEscribe;
  return { permitido: true, cuentaParaLimite: !hayRelacion };
}

/** ¿Le quedan conversaciones nuevas este mes? Solo aplica a cuentas de empresa. */
export function quedanConversaciones(plan: Plan, usadasEsteMes: number): boolean {
  return usadasEsteMes < LIMITE_CONVERSACIONES[plan];
}

/** Primer instante del mes natural en curso: el límite se cuenta por mes. */
export function inicioDelMes(ahora: Date): Date {
  return new Date(ahora.getFullYear(), ahora.getMonth(), 1, 0, 0, 0, 0);
}
