import { describe, expect, it } from "vitest";

import { PESOS } from "@/lib/feed-pesos";
import { edadEnDias, puntuar, recencia, relevancia } from "@/lib/feed-score";

describe("recencia", () => {
  it("lo de hoy vale 1 y a los 3 días la mitad", () => {
    expect(recencia(0)).toBe(1);
    expect(recencia(3)).toBeCloseTo(0.5, 5);
  });

  it("a los 10 días ha perdido mucho peso", () => {
    expect(recencia(10)).toBeCloseTo(0.231, 3);
  });

  it("decae siempre, nunca sube", () => {
    expect(recencia(1)).toBeGreaterThan(recencia(2));
    expect(recencia(2)).toBeGreaterThan(recencia(30));
  });

  it("una fecha futura no vale más que hoy", () => {
    expect(recencia(-5)).toBe(1);
  });
});

describe("relevancia", () => {
  it("sin relación ninguna es 0", () => {
    expect(relevancia({ mismoSector: false, autorRelacionado: false })).toBe(0);
  });

  it("solo el sector, o solo la relación, puntúan en parte", () => {
    expect(relevancia({ mismoSector: true, autorRelacionado: false })).toBeCloseTo(0.6);
    expect(relevancia({ mismoSector: false, autorRelacionado: true })).toBeCloseTo(0.5);
  });

  it("las dos cosas juntas llegan al máximo sin pasarse", () => {
    expect(relevancia({ mismoSector: true, autorRelacionado: true })).toBe(1);
  });
});

describe("puntuar", () => {
  const nada = { edadDias: 10, mismoSector: false, autorRelacionado: false, habilidades: 0 };

  it("lo mejor posible se acerca a 1", () => {
    const p = puntuar({ edadDias: 0, mismoSector: true, autorRelacionado: true, habilidades: 1 });
    expect(p.total).toBeCloseTo(PESOS.recencia + PESOS.relevancia + PESOS.habilidades, 5);
    expect(p.total).toBeCloseTo(1, 5);
  });

  it("una publicación de tu sector gana a una ajena de la misma fecha", () => {
    const propia = puntuar({ ...nada, mismoSector: true });
    expect(propia.total).toBeGreaterThan(puntuar(nada).total);
  });

  it("entre dos iguales, gana la más reciente", () => {
    const hoy = puntuar({ ...nada, edadDias: 0 });
    const vieja = puntuar({ ...nada, edadDias: 20 });
    expect(hoy.total).toBeGreaterThan(vieja.total);
  });

  it("explica por qué aparece", () => {
    const p = puntuar({ edadDias: 0, mismoSector: true, autorRelacionado: true, habilidades: 0.8 });
    expect(p.motivos).toContain("es de tu sector");
    expect(p.motivos).toContain("sigues a quien la publica");
    expect(p.motivos).toContain("coincide con tus habilidades");
    expect(p.motivos).toContain("es de hoy");
  });

  it("no da motivos cuando no hay ninguno", () => {
    expect(puntuar(nada).motivos).toEqual([]);
  });

  it("un valor de habilidades fuera de rango se recorta", () => {
    expect(puntuar({ ...nada, habilidades: 5 }).habilidades).toBe(1);
    expect(puntuar({ ...nada, habilidades: -2 }).habilidades).toBe(0);
  });
});

describe("edadEnDias", () => {
  it("cuenta los días entre dos fechas", () => {
    const ahora = new Date("2026-11-17T12:00:00Z");
    expect(edadEnDias(new Date("2026-11-14T12:00:00Z"), ahora)).toBeCloseTo(3, 5);
  });
});
