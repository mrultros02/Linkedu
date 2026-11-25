// Comprobaciones de sesión y permisos. Son la única puerta: cualquier página o
// server action que necesite usuario identificado pasa por aquí.
// Nunca se confía en lo que diga el cliente sobre quién es o qué plan tiene.
import { headers } from "next/headers";
import { cache } from "react";

import type { Plan, TipoCuenta } from "@/schemas/cuentas";
import { auth } from "@/server/auth/config";
import { esInvitado } from "@/server/auth/invitado";

export type UsuarioSesion = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  tipoCuenta: TipoCuenta;
  plan: Plan;
};

/**
 * Usuario de la sesión actual, o null si no ha iniciado sesión.
 *
 * Envuelta en `cache` de React porque ahora el layout de `(inicio)` y la
 * página de la portada llaman los dos a `obtenerVisitante` (y por tanto a
 * esta función) en la misma petición: sin esto, leería la sesión dos veces.
 */
export const obtenerUsuario = cache(async (): Promise<UsuarioSesion | null> => {
  const sesion = await auth.api.getSession({ headers: await headers() });
  if (!sesion) return null;

  const { user } = sesion;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified,
    image: user.image ?? null,
    tipoCuenta: user.tipoCuenta as TipoCuenta,
    plan: (user.plan as Plan) ?? "GRATUITO",
  };
});

export class SinPermisoError extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = "SinPermisoError";
  }
}

/** Exige sesión. Lanza si no la hay, para que la pantalla redirija al inicio de sesión. */
export async function exigirUsuario(): Promise<UsuarioSesion> {
  const usuario = await obtenerUsuario();
  if (!usuario) throw new SinPermisoError("Hay que iniciar sesión");
  return usuario;
}

export async function exigirProfesional(): Promise<UsuarioSesion> {
  const usuario = await exigirUsuario();
  if (usuario.tipoCuenta !== "PROFESIONAL") {
    throw new SinPermisoError("Esto es solo para cuentas de profesional");
  }
  return usuario;
}

export async function exigirEmpresa(): Promise<UsuarioSesion> {
  const usuario = await exigirUsuario();
  if (usuario.tipoCuenta !== "EMPRESA") {
    throw new SinPermisoError("Esto es solo para cuentas de empresa");
  }
  return usuario;
}

/** Para las funciones de pago: "quién ha visto tu perfil" y el límite ampliado de mensajes. */
export async function exigirPremium(): Promise<UsuarioSesion> {
  const usuario = await exigirUsuario();
  if (usuario.plan !== "PREMIUM") {
    throw new SinPermisoError("Esto es una función del plan premium");
  }
  return usuario;
}

export type Visitante =
  | { tipo: "usuario"; usuario: UsuarioSesion }
  | { tipo: "invitado" }
  | { tipo: "anonimo" };

/**
 * Quién está mirando. El invitado puede ver, pero no actuar ni ver datos de
 * contacto (docs/producto.md). El anónimo no ha entrado siquiera.
 */
export async function obtenerVisitante(): Promise<Visitante> {
  const usuario = await obtenerUsuario();
  if (usuario) return { tipo: "usuario", usuario };
  return (await esInvitado()) ? { tipo: "invitado" } : { tipo: "anonimo" };
}

/** ¿Puede dar me gusta, comentar, conectar, seguir, escribir o postularse? */
export function puedeActuar(visitante: Visitante): boolean {
  return visitante.tipo === "usuario";
}

/** ¿Puede ver correos y teléfonos? El invitado no. La web de empresa sí es pública. */
export function puedeVerContacto(visitante: Visitante): boolean {
  return visitante.tipo === "usuario";
}
