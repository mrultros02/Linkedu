import { describe, expect, it } from "vitest";

import { iniciales } from "@/lib/iniciales";

describe("iniciales", () => {
  it("usa la primera letra del nombre y del apellido", () => {
    expect(iniciales("Lucía Fernández Prada")).toBe("LF");
  });

  it("con una sola palabra usa sus dos primeras letras", () => {
    expect(iniciales("NébulaSec")).toBe("NÉ");
  });

  it("ignora los espacios de más", () => {
    expect(iniciales("  Mateo   Herrera  ")).toBe("MH");
  });

  it("no se rompe con un nombre vacío", () => {
    expect(iniciales("   ")).toBe("?");
  });

  it("ignora palabras que no empiezan por letra", () => {
    expect(iniciales("— Noa Villalba")).toBe("NV");
  });
});
