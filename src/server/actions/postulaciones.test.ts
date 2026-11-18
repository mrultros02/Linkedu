// La empresa solo decide sobre las postulaciones a SUS búsquedas. La
// comprobación no está en el formulario (que se puede falsear), sino en la
// consulta: se busca la postulación filtrando por el dueño de la búsqueda, y
// si no aparece, no se escribe nada. Esto prueba justo eso.
import { beforeEach, describe, expect, it, vi } from "vitest";

// `vi.hoisted` porque `vi.mock` se sube al principio del archivo: unas
// constantes normales todavía no existirían cuando se evalúa la factoría.
const { findFirst, update } = vi.hoisted(() => ({ findFirst: vi.fn(), update: vi.fn() }));

vi.mock("@/server/db", () => ({ db: { postulacion: { findFirst, update } } }));

vi.mock("@/server/auth/session", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/server/auth/session")>();
  return {
    ...real,
    exigirEmpresa: vi.fn(async () => ({
      id: "user-empresa",
      name: "Empresa",
      email: "empresa@ejemplo.test",
      emailVerified: true,
      image: null,
      tipoCuenta: "EMPRESA" as const,
      plan: "GRATUITO" as const,
    })),
  };
});

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { responderPostulacion } from "@/server/actions/postulaciones";

function datosDe(campos: Record<string, string>): FormData {
  const datos = new FormData();
  for (const [clave, valor] of Object.entries(campos)) datos.set(clave, valor);
  return datos;
}

describe("responderPostulacion", () => {
  beforeEach(() => {
    findFirst.mockReset();
    update.mockReset();
  });

  it("no escribe nada si la postulación no es de una búsqueda suya", async () => {
    findFirst.mockResolvedValueOnce(null);

    await responderPostulacion(datosDe({ postulacionId: "post-ajena", decision: "RECHAZADA" }));

    expect(update).not.toHaveBeenCalled();
  });

  it("busca la postulación filtrando por el dueño de la búsqueda", async () => {
    findFirst.mockResolvedValueOnce({ id: "post-1", busquedaId: "busqueda-1" });

    await responderPostulacion(datosDe({ postulacionId: "post-1", decision: "ACEPTADA" }));

    expect(findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          id: "post-1",
          busqueda: { empresa: { userId: "user-empresa" } },
        }),
      }),
    );
    expect(update).toHaveBeenCalledWith({ where: { id: "post-1" }, data: { estado: "ACEPTADA" } });
  });

  it("no acepta una decisión inventada", async () => {
    await responderPostulacion(datosDe({ postulacionId: "post-1", decision: "CONTRATADA" }));

    expect(findFirst).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });
});
