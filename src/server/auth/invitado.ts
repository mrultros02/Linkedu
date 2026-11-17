// Modo invitado (docs/producto.md): se puede entrar sin cuenta para mirar.
// Se guarda en una cookie, así la portada sigue siendo "/" para quien ha
// entrado, con cuenta o sin ella, y se puede salir del modo invitado.
import { cookies } from "next/headers";

export const COOKIE_INVITADO = "formalink_invitado";

export async function esInvitado(): Promise<boolean> {
  const galletas = await cookies();
  return galletas.get(COOKIE_INVITADO)?.value === "1";
}

export async function marcarComoInvitado(): Promise<void> {
  const galletas = await cookies();
  galletas.set(COOKIE_INVITADO, "1", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function olvidarInvitado(): Promise<void> {
  const galletas = await cookies();
  galletas.delete(COOKIE_INVITADO);
}
