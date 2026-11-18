import { describe, expect, it } from "vitest";

import {
  inicioDelMes,
  LIMITE_CONVERSACIONES,
  puedeIniciarConversacion,
  quedanConversaciones,
  type RelacionesContacto,
} from "@/lib/mensajeria-permisos";

const SIN_RELACION: RelacionesContacto = {
  conexionAceptada: false,
  sigueAlDestinatario: false,
  hayPostulacion: false,
  alianzaAceptada: false,
  destinatarioSigueAQuienEscribe: false,
};

const PROFESIONAL = { tipoCuenta: "PROFESIONAL", verificada: false } as const;
const VERIFICADA = { tipoCuenta: "EMPRESA", verificada: true } as const;
const SIN_VERIFICAR = { tipoCuenta: "EMPRESA", verificada: false } as const;
const A_PROFESIONAL = { tipoCuenta: "PROFESIONAL" } as const;
const A_EMPRESA = { tipoCuenta: "EMPRESA" } as const;

describe("entre profesionales", () => {
  it("hace falta conexión aceptada", () => {
    expect(puedeIniciarConversacion(PROFESIONAL, A_PROFESIONAL, SIN_RELACION).permitido).toBe(false);
  });

  it("con conexión aceptada se escriben libremente, sin tocar ningún límite", () => {
    const permiso = puedeIniciarConversacion(PROFESIONAL, A_PROFESIONAL, {
      ...SIN_RELACION,
      conexionAceptada: true,
    });
    expect(permiso).toEqual({ permitido: true, cuentaParaLimite: false });
  });
});

describe("empresa verificada a profesional", () => {
  it("puede escribir a cualquiera, y sin relación previa cuenta para el límite", () => {
    expect(puedeIniciarConversacion(VERIFICADA, A_PROFESIONAL, SIN_RELACION)).toEqual({
      permitido: true,
      cuentaParaLimite: true,
    });
  });

  it("no cuenta si el profesional se había postulado a una de sus búsquedas", () => {
    const permiso = puedeIniciarConversacion(VERIFICADA, A_PROFESIONAL, {
      ...SIN_RELACION,
      hayPostulacion: true,
    });
    expect(permiso).toEqual({ permitido: true, cuentaParaLimite: false });
  });

  it("no cuenta si el profesional ya sigue a la empresa", () => {
    const permiso = puedeIniciarConversacion(VERIFICADA, A_PROFESIONAL, {
      ...SIN_RELACION,
      destinatarioSigueAQuienEscribe: true,
    });
    expect(permiso).toEqual({ permitido: true, cuentaParaLimite: false });
  });
});

describe("empresa sin verificar a profesional", () => {
  it("no puede escribir a un desconocido", () => {
    const permiso = puedeIniciarConversacion(SIN_VERIFICAR, A_PROFESIONAL, SIN_RELACION);
    expect(permiso.permitido).toBe(false);
    if (!permiso.permitido) expect(permiso.motivo).toMatch(/Verifica tu empresa/);
  });

  it("sí puede contestar a quien se ha postulado a sus búsquedas, y no cuenta para el límite", () => {
    const permiso = puedeIniciarConversacion(SIN_VERIFICAR, A_PROFESIONAL, {
      ...SIN_RELACION,
      hayPostulacion: true,
    });
    expect(permiso).toEqual({ permitido: true, cuentaParaLimite: false });
  });
});

describe("profesional a empresa", () => {
  it("hace falta seguirla o haberse postulado", () => {
    expect(puedeIniciarConversacion(PROFESIONAL, A_EMPRESA, SIN_RELACION).permitido).toBe(false);
    expect(
      puedeIniciarConversacion(PROFESIONAL, A_EMPRESA, { ...SIN_RELACION, sigueAlDestinatario: true })
        .permitido,
    ).toBe(true);
    expect(
      puedeIniciarConversacion(PROFESIONAL, A_EMPRESA, { ...SIN_RELACION, hayPostulacion: true })
        .permitido,
    ).toBe(true);
  });

  it("nunca cuenta para el límite: el límite es de las empresas", () => {
    const permiso = puedeIniciarConversacion(PROFESIONAL, A_EMPRESA, {
      ...SIN_RELACION,
      hayPostulacion: true,
    });
    expect(permiso).toEqual({ permitido: true, cuentaParaLimite: false });
  });
});

describe("entre empresas", () => {
  it("hace falta alianza aceptada o seguirla", () => {
    expect(puedeIniciarConversacion(VERIFICADA, A_EMPRESA, SIN_RELACION).permitido).toBe(false);
    expect(
      puedeIniciarConversacion(VERIFICADA, A_EMPRESA, { ...SIN_RELACION, alianzaAceptada: true })
        .permitido,
    ).toBe(true);
    expect(
      puedeIniciarConversacion(SIN_VERIFICAR, A_EMPRESA, { ...SIN_RELACION, sigueAlDestinatario: true })
        .permitido,
    ).toBe(true);
  });

  it("no cuentan para el límite: ya exigen una relación previa", () => {
    const permiso = puedeIniciarConversacion(VERIFICADA, A_EMPRESA, {
      ...SIN_RELACION,
      alianzaAceptada: true,
    });
    expect(permiso).toEqual({ permitido: true, cuentaParaLimite: false });
  });
});

describe("límite mensual", () => {
  it("son 15 en el plan gratuito y 100 en premium", () => {
    expect(LIMITE_CONVERSACIONES.GRATUITO).toBe(15);
    expect(LIMITE_CONVERSACIONES.PREMIUM).toBe(100);
  });

  it("deja escribir hasta llegar al tope, no después", () => {
    expect(quedanConversaciones("GRATUITO", 14)).toBe(true);
    expect(quedanConversaciones("GRATUITO", 15)).toBe(false);
    expect(quedanConversaciones("PREMIUM", 15)).toBe(true);
    expect(quedanConversaciones("PREMIUM", 100)).toBe(false);
  });

  it("el mes empieza el día 1 a las 00:00, hora local", () => {
    const inicio = inicioDelMes(new Date(2026, 10, 18, 17, 42, 9));
    expect(inicio.getFullYear()).toBe(2026);
    expect(inicio.getMonth()).toBe(10);
    expect(inicio.getDate()).toBe(1);
    expect(inicio.getHours()).toBe(0);
    expect(inicio.getMinutes()).toBe(0);
  });
});
