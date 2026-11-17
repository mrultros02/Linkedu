import { describe, expect, it } from "vitest";

import {
  correoCoincideConWeb,
  dominioDeCorreo,
  dominioDeWeb,
  esProveedorGratuito,
  puedeVerificarse,
} from "@/lib/dominios";

describe("dominioDeCorreo", () => {
  it("saca el dominio y lo pasa a minúsculas", () => {
    expect(dominioDeCorreo("  Ana@Ejemplo.ES ")).toBe("ejemplo.es");
  });

  it("rechaza lo que no es un correo", () => {
    expect(dominioDeCorreo("ana")).toBeNull();
    expect(dominioDeCorreo("ana@sinpunto")).toBeNull();
    expect(dominioDeCorreo("ana@a@b.es")).toBeNull();
  });
});

describe("dominioDeWeb", () => {
  it("quita protocolo, www y lo que va tras la barra", () => {
    expect(dominioDeWeb("https://www.Ejemplo.es/cursos")).toBe("ejemplo.es");
    expect(dominioDeWeb("ejemplo.es")).toBe("ejemplo.es");
  });
});

describe("esProveedorGratuito", () => {
  it("detecta los proveedores gratuitos", () => {
    expect(esProveedorGratuito("ana@gmail.com")).toBe(true);
    expect(esProveedorGratuito("ana@hotmail.es")).toBe(true);
  });

  it("no marca un dominio propio", () => {
    expect(esProveedorGratuito("ana@formacionejemplo.es")).toBe(false);
  });
});

describe("correoCoincideConWeb", () => {
  it("acepta el mismo dominio", () => {
    expect(correoCoincideConWeb("ana@ejemplo.es", "https://www.ejemplo.es")).toBe(true);
  });

  it("acepta un subdominio del de la web", () => {
    expect(correoCoincideConWeb("ana@cursos.ejemplo.es", "ejemplo.es")).toBe(true);
  });

  it("rechaza un dominio distinto", () => {
    expect(correoCoincideConWeb("ana@otracosa.es", "ejemplo.es")).toBe(false);
  });

  it("no se deja engañar por un dominio que solo acaba igual", () => {
    expect(correoCoincideConWeb("ana@noesejemplo.es", "ejemplo.es")).toBe(false);
  });
});

describe("puedeVerificarse", () => {
  it("una empresa con correo de su dominio puede lucir distintivo", () => {
    expect(puedeVerificarse("info@ejemplo.es", "https://ejemplo.es")).toEqual({
      verificable: true,
    });
  });

  it("con un correo gratuito, no", () => {
    expect(puedeVerificarse("info@gmail.com", "https://ejemplo.es")).toEqual({
      verificable: false,
      motivo: "proveedor-gratuito",
    });
  });

  it("si el dominio no coincide con la web, no (pero el registro sí se permite)", () => {
    expect(puedeVerificarse("info@otrodominio.es", "https://ejemplo.es")).toEqual({
      verificable: false,
      motivo: "dominio-no-coincide",
    });
  });

  it("con datos inválidos, lo dice", () => {
    expect(puedeVerificarse("noesuncorreo", "ejemplo.es")).toEqual({
      verificable: false,
      motivo: "datos-invalidos",
    });
  });
});
