// Prueba de acceso denegado (convenciones-nextjs): quien no ha iniciado
// sesión no puede publicar, dar me gusta, comentar, postularse, conectar ni
// seguir. Cada acción nueva empieza llamando a `exigirUsuario`/`exigirProfesional`;
// aquí se simula que esa comprobación falla, como le pasaría a un invitado o a
// alguien sin sesión, y se comprueba que la acción no continúa.
import { describe, expect, it, vi } from "vitest";

vi.mock("@/server/db", () => ({ db: {} }));

vi.mock("@/server/auth/session", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/server/auth/session")>();
  const denegado = vi.fn(async () => {
    throw new real.SinPermisoError("Hay que iniciar sesión");
  });
  return { ...real, exigirUsuario: denegado, exigirProfesional: denegado };
});

import { comentarPublicacion, crearPublicacion, darMeGusta } from "@/server/actions/publicaciones";
import { postularse } from "@/server/actions/busquedas";
import { enviarSolicitudConexion, seguirEmpresa } from "@/server/actions/relaciones";
import { ESTADO_PUBLICAR_INICIAL } from "@/schemas/publicaciones";

function datosDe(campos: Record<string, string>): FormData {
  const datos = new FormData();
  for (const [clave, valor] of Object.entries(campos)) datos.set(clave, valor);
  return datos;
}

describe("acceso denegado sin sesión", () => {
  it("no se puede publicar", async () => {
    await expect(
      crearPublicacion(ESTADO_PUBLICAR_INICIAL, datosDe({ contenido: "Hola" })),
    ).rejects.toThrow(/iniciar sesión/i);
  });

  it("no se puede dar me gusta", async () => {
    await expect(darMeGusta(datosDe({ publicacionId: "pub-1" }))).rejects.toThrow(/iniciar sesión/i);
  });

  it("no se puede comentar", async () => {
    await expect(
      comentarPublicacion(datosDe({ publicacionId: "pub-1", contenido: "Hola" })),
    ).rejects.toThrow(/iniciar sesión/i);
  });

  it("no se puede postular a una búsqueda", async () => {
    await expect(postularse(datosDe({ busquedaId: "busqueda-1" }))).rejects.toThrow(/iniciar sesión/i);
  });

  it("no se puede enviar una solicitud de conexión", async () => {
    await expect(
      enviarSolicitudConexion(datosDe({ perfilProfesionalId: "perfil-1" })),
    ).rejects.toThrow(/iniciar sesión/i);
  });

  it("no se puede seguir a una empresa", async () => {
    await expect(seguirEmpresa(datosDe({ empresaId: "empresa-1" }))).rejects.toThrow(/iniciar sesión/i);
  });
});
