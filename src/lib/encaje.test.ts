import { describe, expect, it } from "vitest";

import {
  calcularEncaje,
  compararPorEncaje,
  encajeDestacado,
  ENCAJE_DESTACADO,
  resumenEncaje,
} from "@/lib/encaje";

const h = (id: string, nombre: string) => ({ id, nombre });

describe("calcularEncaje", () => {
  it("el ejemplo de producto.md: pide 5 y tiene 4 -> 80 %", () => {
    const exigidas = [h("1", "Pentesting"), h("2", "OSCP"), h("3", "Redes"), h("4", "Linux"), h("5", "Terraform")];
    const propias = [h("1", "Pentesting"), h("2", "OSCP"), h("3", "Redes"), h("4", "Linux")];

    const encaje = calcularEncaje(exigidas, propias);

    expect(encaje.porcentaje).toBe(80);
    expect(encaje.coinciden).toHaveLength(4);
    expect(encaje.faltan.map((x) => x.nombre)).toEqual(["Terraform"]);
  });

  it("cumplir todas da 100 %", () => {
    expect(calcularEncaje([h("1", "AWS")], [h("1", "AWS")]).porcentaje).toBe(100);
  });

  it("no cumplir ninguna da 0 %", () => {
    expect(calcularEncaje([h("1", "AWS")], [h("9", "Kotlin")]).porcentaje).toBe(0);
  });

  it("si no se exige ninguna habilidad, no hay porcentaje que mostrar", () => {
    expect(calcularEncaje([], [h("1", "AWS")]).porcentaje).toBeNull();
  });

  it("las habilidades de sobra del profesional no suben el porcentaje", () => {
    const encaje = calcularEncaje([h("1", "AWS")], [h("1", "AWS"), h("2", "Azure"), h("3", "GCP")]);
    expect(encaje.porcentaje).toBe(100);
    expect(encaje.coinciden).toHaveLength(1);
  });

  it("compara por identificador, no por nombre parecido", () => {
    expect(calcularEncaje([h("1", "Linux")], [h("2", "Linux")]).porcentaje).toBe(0);
  });

  it("redondea al entero más cercano", () => {
    const exigidas = [h("1", "a"), h("2", "b"), h("3", "c")];
    expect(calcularEncaje(exigidas, [h("1", "a")]).porcentaje).toBe(33);
    expect(calcularEncaje(exigidas, [h("1", "a"), h("2", "b")]).porcentaje).toBe(67);
  });
});

describe("resumenEncaje", () => {
  it("dice cuántas cumples y qué te falta", () => {
    const encaje = calcularEncaje([h("1", "Pentesting"), h("2", "Terraform")], [h("1", "Pentesting")]);
    expect(resumenEncaje(encaje)).toBe("1 de 2 habilidades, te falta Terraform");
  });

  it("usa el plural cuando faltan varias", () => {
    const encaje = calcularEncaje([h("1", "A"), h("2", "B"), h("3", "C")], [h("1", "A")]);
    expect(resumenEncaje(encaje)).toBe("1 de 3 habilidades, te faltan B, C");
  });

  it("lo dice cuando cumples todas", () => {
    const encaje = calcularEncaje([h("1", "A")], [h("1", "A")]);
    expect(resumenEncaje(encaje)).toBe("1 de 1 habilidades: cumples todas");
  });

  it("sin habilidades exigidas no hay frase", () => {
    expect(resumenEncaje(calcularEncaje([], []))).toBeNull();
  });
});

describe("compararPorEncaje", () => {
  const exigidas = [h("1", "Kubernetes"), h("2", "Terraform")];
  const conEncaje = (nombre: string, propias: { id: string; nombre: string }[]) => ({
    nombre,
    encaje: calcularEncaje(exigidas, propias),
  });

  it("ordena de más a menos encaje", () => {
    const lista = [
      conEncaje("Ninguna", []),
      conEncaje("Las dos", exigidas),
      conEncaje("Una", [h("1", "Kubernetes")]),
    ];

    lista.sort(compararPorEncaje);

    expect(lista.map((x) => x.nombre)).toEqual(["Las dos", "Una", "Ninguna"]);
  });

  it("a igual encaje, orden alfabético: la lista no baila entre refrescos", () => {
    const lista = [conEncaje("Zoe", exigidas), conEncaje("Ana", exigidas)];

    lista.sort(compararPorEncaje);

    expect(lista.map((x) => x.nombre)).toEqual(["Ana", "Zoe"]);
  });

  it("sin habilidades exigidas manda el alfabético, con la ñ en su sitio", () => {
    const sinEncaje = (nombre: string) => ({ nombre, encaje: calcularEncaje([], []) });
    const lista = [sinEncaje("Núñez"), sinEncaje("Nuñez"), sinEncaje("Mateo")];

    lista.sort(compararPorEncaje);

    expect(lista.map((x) => x.nombre)).toEqual(["Mateo", "Nuñez", "Núñez"]);
  });
});

describe("encajeDestacado", () => {
  /** Un encaje de exactamente `porcentaje`, montado con habilidades de mentira. */
  function de(porcentaje: number) {
    const exigidas = Array.from({ length: 100 }, (_, i) => h(String(i), `hab-${i}`));
    return calcularEncaje(exigidas, exigidas.slice(0, porcentaje));
  }

  it("el umbral es 50 %", () => {
    expect(ENCAJE_DESTACADO).toBe(50);
  });

  it("49 % no destaca y 50 % sí: el umbral entra", () => {
    expect(encajeDestacado(de(49))).toBe(false);
    expect(encajeDestacado(de(50))).toBe(true);
  });

  it("0 % y 100 % se comportan como dicen los extremos", () => {
    expect(encajeDestacado(de(0))).toBe(false);
    expect(encajeDestacado(de(100))).toBe(true);
  });

  it("sin habilidades exigidas no destaca: no hay porcentaje que comparar", () => {
    expect(encajeDestacado(calcularEncaje([], [h("1", "AWS")]))).toBe(false);
  });

  it("sin encaje tampoco: en la duda no se destaca", () => {
    expect(encajeDestacado(null)).toBe(false);
    expect(encajeDestacado(undefined)).toBe(false);
  });
});
