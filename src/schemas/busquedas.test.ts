import { describe, expect, it } from "vitest";

import {
  MAX_DESCRIPCION_BUSQUEDA,
  MAX_HABILIDADES_BUSQUEDA,
  MAX_TITULO_BUSQUEDA,
  publicarBusquedaSchema,
} from "@/schemas/busquedas";

/** Una búsqueda válida, para cambiarle un solo campo en cada prueba. */
function busqueda(cambios: Record<string, unknown> = {}) {
  return {
    titulo: "Formador de pentesting web",
    descripcion: "Buscamos quien imparta el curso de pentesting web avanzado, dos tardes por semana.",
    modalidad: "ONLINE",
    habilidadIds: ["hab-1", "hab-2"],
    ...cambios,
  };
}

describe("publicarBusquedaSchema", () => {
  it("acepta una búsqueda con los cuatro campos", () => {
    expect(publicarBusquedaSchema.safeParse(busqueda()).success).toBe(true);
  });

  it("recorta los espacios del título y del texto", () => {
    const analisis = publicarBusquedaSchema.safeParse(
      busqueda({ titulo: "  Formador de Kubernetes  " }),
    );
    expect(analisis.success && analisis.data.titulo).toBe("Formador de Kubernetes");
  });

  it("no acepta un título de menos de 5 caracteres", () => {
    expect(publicarBusquedaSchema.safeParse(busqueda({ titulo: "Hola" })).success).toBe(false);
  });

  it("no acepta un título más largo que el tope", () => {
    const largo = "a".repeat(MAX_TITULO_BUSQUEDA + 1);
    expect(publicarBusquedaSchema.safeParse(busqueda({ titulo: largo })).success).toBe(false);
  });

  it("no acepta un texto demasiado corto ni demasiado largo", () => {
    expect(publicarBusquedaSchema.safeParse(busqueda({ descripcion: "Muy corto" })).success).toBe(false);
    const largo = "a".repeat(MAX_DESCRIPCION_BUSQUEDA + 1);
    expect(publicarBusquedaSchema.safeParse(busqueda({ descripcion: largo })).success).toBe(false);
  });

  it("no acepta una modalidad inventada", () => {
    expect(publicarBusquedaSchema.safeParse(busqueda({ modalidad: "HIBRIDO" })).success).toBe(false);
  });

  it("exige modalidad: no vale dejarla sin elegir", () => {
    expect(publicarBusquedaSchema.safeParse(busqueda({ modalidad: null })).success).toBe(false);
  });

  it("acepta las tres modalidades decididas", () => {
    for (const modalidad of ["PRESENCIAL", "ONLINE", "BOOTCAMP"]) {
      expect(publicarBusquedaSchema.safeParse(busqueda({ modalidad })).success).toBe(true);
    }
  });

  it("exige al menos una habilidad: sin ellas no hay encaje que calcular", () => {
    expect(publicarBusquedaSchema.safeParse(busqueda({ habilidadIds: [] })).success).toBe(false);
  });

  it("acepta justo el tope de habilidades, y una más no", () => {
    const justas = Array.from({ length: MAX_HABILIDADES_BUSQUEDA }, (_, i) => `hab-${i}`);
    expect(publicarBusquedaSchema.safeParse(busqueda({ habilidadIds: justas })).success).toBe(true);
    expect(
      publicarBusquedaSchema.safeParse(busqueda({ habilidadIds: [...justas, "hab-extra"] })).success,
    ).toBe(false);
  });
});
