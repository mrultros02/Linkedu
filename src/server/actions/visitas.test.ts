// Pruebas de la única acción nueva de escritura de esta funcionalidad
// (convenciones-nextjs: toda acción con permisos lleva al menos una prueba
// de lo que no debe hacer). Aquí el "permiso" es de privacidad (skill
// rgpd-privacidad): el invitado no tiene identidad que registrar y nadie
// genera una visita a su propio perfil.
import { beforeEach, describe, expect, it, vi } from "vitest";

const { findFirst, create } = vi.hoisted(() => ({ findFirst: vi.fn(), create: vi.fn() }));

vi.mock("@/server/db", () => ({
  db: { visitaPerfil: { findFirst, create } },
}));

import { registrarVisitaEmpresa, registrarVisitaPerfilProfesional } from "@/server/actions/visitas";
import type { Visitante } from "@/server/auth/session";

const visitanteConCuenta: Visitante = {
  tipo: "usuario",
  usuario: {
    id: "user-visitante",
    name: "Quien mira",
    email: "quien-mira@correo-demo.test",
    emailVerified: true,
    image: null,
    tipoCuenta: "PROFESIONAL",
    plan: "GRATUITO",
  },
};

const invitado: Visitante = { tipo: "invitado" };

beforeEach(() => {
  findFirst.mockReset();
  create.mockReset();
});

describe("registrarVisitaPerfilProfesional", () => {
  it("no registra nada para un invitado: no tiene identidad que guardar", async () => {
    await registrarVisitaPerfilProfesional(invitado, "perfil-1", "user-dueno");
    expect(create).not.toHaveBeenCalled();
  });

  it("no registra nada cuando quien mira es el dueño del perfil", async () => {
    await registrarVisitaPerfilProfesional(visitanteConCuenta, "perfil-1", "user-visitante");
    expect(create).not.toHaveBeenCalled();
  });

  it("registra la visita cuando hay cuenta, no es el propio dueño y no hay una visita reciente", async () => {
    findFirst.mockResolvedValue(null);
    await registrarVisitaPerfilProfesional(visitanteConCuenta, "perfil-1", "user-dueno");
    expect(create).toHaveBeenCalledWith({ data: { visitanteId: "user-visitante", perfilProfesionalId: "perfil-1" } });
  });

  it("no duplica si ya hay una visita reciente del mismo visitante", async () => {
    findFirst.mockResolvedValue({ id: "visita-existente" });
    await registrarVisitaPerfilProfesional(visitanteConCuenta, "perfil-1", "user-dueno");
    expect(create).not.toHaveBeenCalled();
  });
});

describe("registrarVisitaEmpresa", () => {
  it("no registra nada para un invitado", async () => {
    await registrarVisitaEmpresa(invitado, "empresa-1", "user-dueno");
    expect(create).not.toHaveBeenCalled();
  });

  it("no registra nada cuando la propia empresa visita su perfil", async () => {
    await registrarVisitaEmpresa(visitanteConCuenta, "empresa-1", "user-visitante");
    expect(create).not.toHaveBeenCalled();
  });

  it("registra la visita cuando corresponde", async () => {
    findFirst.mockResolvedValue(null);
    await registrarVisitaEmpresa(visitanteConCuenta, "empresa-1", "user-dueno");
    expect(create).toHaveBeenCalledWith({ data: { visitanteId: "user-visitante", empresaId: "empresa-1" } });
  });
});
