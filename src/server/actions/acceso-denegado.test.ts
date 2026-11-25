// Prueba de acceso denegado (convenciones-nextjs): quien no ha iniciado
// sesión no puede publicar, dar me gusta, comentar, postularse, conectar,
// seguir, escribir, editar su perfil ni decidir sobre una postulación.
// Cada acción nueva empieza llamando a `exigirUsuario`/`exigirProfesional`/
// `exigirEmpresa`; aquí se simula que esa comprobación falla, como le pasaría
// a un invitado o a alguien sin sesión, y se comprueba que no continúa.
//
// Al añadir una server action, añádela también aquí.
import { describe, expect, it, vi } from "vitest";

vi.mock("@/server/db", () => ({ db: {} }));

vi.mock("@/server/auth/session", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/server/auth/session")>();
  const denegado = vi.fn(async () => {
    throw new real.SinPermisoError("Hay que iniciar sesión");
  });
  return {
    ...real,
    exigirUsuario: denegado,
    exigirProfesional: denegado,
    exigirEmpresa: denegado,
  };
});

import { comentarPublicacion, crearPublicacion, darMeGusta } from "@/server/actions/publicaciones";
import { cerrarBusqueda, postularse, publicarBusqueda } from "@/server/actions/busquedas";
import { enviarSolicitudConexion, seguirEmpresa } from "@/server/actions/relaciones";
import { abrirConversacion, enviarMensaje } from "@/server/actions/mensajes";
import { guardarPerfilEmpresa, guardarPerfilProfesional } from "@/server/actions/perfil";
import { responderPostulacion } from "@/server/actions/postulaciones";
import { ESTADO_PUBLICAR_INICIAL } from "@/schemas/publicaciones";
import { ESTADO_INICIAL } from "@/schemas/cuentas";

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

  it("no se puede publicar una búsqueda", async () => {
    await expect(
      publicarBusqueda(ESTADO_INICIAL, datosDe({ titulo: "Formador de Kubernetes" })),
    ).rejects.toThrow(/iniciar sesión/i);
  });

  it("no se puede cerrar una búsqueda", async () => {
    await expect(cerrarBusqueda(datosDe({ busquedaId: "busqueda-1" }))).rejects.toThrow(
      /iniciar sesión/i,
    );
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

  it("no se puede abrir una conversación", async () => {
    await expect(abrirConversacion(datosDe({ destinatarioUserId: "user-1" }))).rejects.toThrow(
      /iniciar sesión/i,
    );
  });

  it("no se puede enviar un mensaje", async () => {
    await expect(
      enviarMensaje({ ok: false }, datosDe({ conversacionId: "conv-1", contenido: "Hola" })),
    ).rejects.toThrow(/iniciar sesión/i);
  });

  it("no se puede editar un perfil de profesional", async () => {
    await expect(
      guardarPerfilProfesional(ESTADO_INICIAL, datosDe({ titular: "Formadora" })),
    ).rejects.toThrow(/iniciar sesión/i);
  });

  it("no se puede editar un perfil de empresa", async () => {
    await expect(
      guardarPerfilEmpresa(ESTADO_INICIAL, datosDe({ nombre: "Empresa" })),
    ).rejects.toThrow(/iniciar sesión/i);
  });

  it("no se puede aceptar ni descartar una postulación", async () => {
    await expect(
      responderPostulacion(datosDe({ postulacionId: "post-1", decision: "ACEPTADA" })),
    ).rejects.toThrow(/iniciar sesión/i);
  });
});
