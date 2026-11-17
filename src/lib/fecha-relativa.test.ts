import { describe, expect, it } from "vitest";

import { fechaRelativa } from "@/lib/fecha-relativa";

const AHORA = new Date("2026-11-17T12:00:00.000Z");
const hace = (ms: number) => new Date(AHORA.getTime() - ms);

describe("fechaRelativa", () => {
  it("menos de un minuto es 'ahora mismo'", () => {
    expect(fechaRelativa(hace(30_000), AHORA)).toBe("ahora mismo");
  });

  it("minutos", () => {
    expect(fechaRelativa(hace(5 * 60_000), AHORA)).toBe("hace 5 min");
  });

  it("horas", () => {
    expect(fechaRelativa(hace(3 * 60 * 60_000), AHORA)).toBe("hace 3 h");
  });

  it("días", () => {
    expect(fechaRelativa(hace(2 * 24 * 60 * 60_000), AHORA)).toBe("hace 2 d");
  });

  it("semanas", () => {
    expect(fechaRelativa(hace(14 * 24 * 60 * 60_000), AHORA)).toBe("hace 2 sem");
  });

  it("nunca da una fecha negativa cuando es futura", () => {
    expect(fechaRelativa(new Date(AHORA.getTime() + 60_000), AHORA)).toBe("ahora mismo");
  });
});
