// Publicar una búsqueda: lo que no se cree del formulario.
//
// Tres cosas se comprueban contra la base de datos, nunca contra lo que llega:
// que la empresa es la de la sesión, que el sector es de esa empresa y que
// cada habilidad pertenece a la taxonomía de ese sector. Si algo no cuadra no
// se escribe NADA, para que no quede una búsqueda con las habilidades a medias
// (el encaje se calcula sobre ellas: una lista incompleta miente).
import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  empresaFindUnique,
  habilidadFindMany,
  transaction,
  busquedaCreate,
  publicacionCreate,
  busquedaFindFirst,
  busquedaUpdate,
} = vi.hoisted(() => ({
  empresaFindUnique: vi.fn(),
  habilidadFindMany: vi.fn(),
  transaction: vi.fn(),
  busquedaCreate: vi.fn(),
  publicacionCreate: vi.fn(),
  busquedaFindFirst: vi.fn(),
  busquedaUpdate: vi.fn(),
}));

vi.mock("@/server/db", () => ({
  db: {
    empresa: { findUnique: empresaFindUnique },
    habilidad: { findMany: habilidadFindMany },
    busqueda: { findFirst: busquedaFindFirst, update: busquedaUpdate },
    $transaction: transaction,
  },
}));

vi.mock("@/server/auth/session", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/server/auth/session")>();
  return {
    ...real,
    exigirEmpresa: vi.fn(async () => ({
      id: "user-empresa",
      name: "CloudForge Training",
      email: "hola@cloudforge-training.test",
      emailVerified: true,
      image: null,
      tipoCuenta: "EMPRESA" as const,
      plan: "GRATUITO" as const,
    })),
  };
});

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
// `redirect` funciona lanzando; aquí no hace falta que lance, solo que no
// rompa: lo que se comprueba es qué se escribió antes de llegar a él.
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));

import { ESTADO_INICIAL } from "@/schemas/cuentas";
import { cerrarBusqueda, publicarBusqueda } from "@/server/actions/busquedas";

const EMPRESA_UN_SECTOR = {
  id: "empresa-cloudforge",
  sectores: [{ sectorId: "sector-cloud" }],
};

function datosDe(campos: Record<string, string | string[]>): FormData {
  const datos = new FormData();
  for (const [clave, valor] of Object.entries(campos)) {
    if (Array.isArray(valor)) valor.forEach((v) => datos.append(clave, v));
    else datos.set(clave, valor);
  }
  return datos;
}

/** Una búsqueda que pasa la validación de forma, para romper un campo a la vez. */
function formulario(cambios: Record<string, string | string[]> = {}): FormData {
  return datosDe({
    titulo: "Formador de Kubernetes",
    descripcion: "Buscamos quien imparta el curso de Kubernetes en producción, dos tardes a la semana.",
    modalidad: "ONLINE",
    habilidadIds: ["hab-kubernetes"],
    ...cambios,
  });
}

describe("publicarBusqueda", () => {
  beforeEach(() => {
    empresaFindUnique.mockReset();
    habilidadFindMany.mockReset();
    transaction.mockReset();
    busquedaCreate.mockReset();
    publicacionCreate.mockReset();

    busquedaCreate.mockResolvedValue({ id: "busqueda-nueva" });
    publicacionCreate.mockResolvedValue({ id: "pub-nueva" });
    transaction.mockImplementation(async (fn: (tx: unknown) => Promise<unknown>) =>
      fn({ busqueda: { create: busquedaCreate }, publicacion: { create: publicacionCreate } }),
    );
  });

  it("no escribe nada si los datos no son válidos", async () => {
    empresaFindUnique.mockResolvedValue(EMPRESA_UN_SECTOR);

    const estado = await publicarBusqueda(ESTADO_INICIAL, formulario({ titulo: "No" }));

    expect(estado.ok).toBe(false);
    expect(estado.campos?.titulo).toBeTruthy();
    expect(transaction).not.toHaveBeenCalled();
  });

  it("rechaza una habilidad que no es de ese sector, y no escribe nada", async () => {
    empresaFindUnique.mockResolvedValue(EMPRESA_UN_SECTOR);
    // La consulta filtra por sector: una habilidad de otro sector no vuelve.
    habilidadFindMany.mockResolvedValue([]);

    const estado = await publicarBusqueda(
      ESTADO_INICIAL,
      formulario({ habilidadIds: ["hab-pentesting-web"] }),
    );

    expect(estado.ok).toBe(false);
    expect(estado.campos?.habilidadIds).toBeTruthy();
    expect(transaction).not.toHaveBeenCalled();
  });

  it("si solo cuadran algunas habilidades, no guarda ninguna", async () => {
    empresaFindUnique.mockResolvedValue(EMPRESA_UN_SECTOR);
    habilidadFindMany.mockResolvedValue([{ id: "hab-kubernetes" }]);

    const estado = await publicarBusqueda(
      ESTADO_INICIAL,
      formulario({ habilidadIds: ["hab-kubernetes", "hab-inventada"] }),
    );

    expect(estado.ok).toBe(false);
    expect(transaction).not.toHaveBeenCalled();
  });

  it("no deja publicar en un sector que no es de la empresa", async () => {
    empresaFindUnique.mockResolvedValue(EMPRESA_UN_SECTOR);

    const estado = await publicarBusqueda(
      ESTADO_INICIAL,
      formulario({ sectorId: "sector-ciberseguridad" }),
    );

    expect(estado.ok).toBe(false);
    expect(estado.campos?.sectorId).toBeTruthy();
    expect(habilidadFindMany).not.toHaveBeenCalled();
    expect(transaction).not.toHaveBeenCalled();
  });

  it("lo dice si la empresa se ha quedado sin sectores", async () => {
    empresaFindUnique.mockResolvedValue({ id: "empresa-cloudforge", sectores: [] });

    const estado = await publicarBusqueda(ESTADO_INICIAL, formulario());

    expect(estado.ok).toBe(false);
    expect(estado.error).toMatch(/sector/i);
    expect(transaction).not.toHaveBeenCalled();
  });

  it("hereda el sector de la empresa cuando el formulario no manda ninguno", async () => {
    empresaFindUnique.mockResolvedValue(EMPRESA_UN_SECTOR);
    habilidadFindMany.mockResolvedValue([{ id: "hab-kubernetes" }]);

    await publicarBusqueda(ESTADO_INICIAL, formulario());

    expect(habilidadFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ sectores: { some: { sectorId: "sector-cloud" } } }),
      }),
    );
    expect(busquedaCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ sectorId: "sector-cloud", empresaId: "empresa-cloudforge" }),
      }),
    );
  });

  it("no cuenta dos veces la misma habilidad", async () => {
    empresaFindUnique.mockResolvedValue(EMPRESA_UN_SECTOR);
    habilidadFindMany.mockResolvedValue([{ id: "hab-kubernetes" }]);

    const estado = await publicarBusqueda(
      ESTADO_INICIAL,
      formulario({ habilidadIds: ["hab-kubernetes", "hab-kubernetes"] }),
    );

    // Sin deduplicar, serían dos exigidas y una encontrada: error falso.
    expect(estado?.ok).not.toBe(false);
    expect(busquedaCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          habilidadesRequeridas: { create: [{ habilidadId: "hab-kubernetes" }] },
        }),
      }),
    );
  });

  it("crea la búsqueda y su publicación del feed en la misma transacción", async () => {
    empresaFindUnique.mockResolvedValue(EMPRESA_UN_SECTOR);
    habilidadFindMany.mockResolvedValue([{ id: "hab-kubernetes" }]);

    await publicarBusqueda(ESTADO_INICIAL, formulario());

    expect(transaction).toHaveBeenCalledTimes(1);
    expect(busquedaCreate).toHaveBeenCalledTimes(1);

    // Sin esta segunda fila la búsqueda no sale en el feed de nadie.
    expect(publicacionCreate).toHaveBeenCalledWith({
      data: {
        autorId: "user-empresa",
        tipo: "BUSQUEDA_PUBLICADA",
        sectorId: "sector-cloud",
        contenido:
          "Buscamos quien imparta el curso de Kubernetes en producción, dos tardes a la semana.",
        busquedaId: "busqueda-nueva",
      },
    });
  });

  it("no manda estado: nace ABIERTA por el valor del esquema", async () => {
    empresaFindUnique.mockResolvedValue(EMPRESA_UN_SECTOR);
    habilidadFindMany.mockResolvedValue([{ id: "hab-kubernetes" }]);

    await publicarBusqueda(ESTADO_INICIAL, formulario());

    expect(busquedaCreate.mock.calls[0][0].data).not.toHaveProperty("estado");
  });
});

describe("cerrarBusqueda", () => {
  beforeEach(() => {
    busquedaFindFirst.mockReset();
    busquedaUpdate.mockReset();
  });

  it("no cierra una búsqueda que no es de esa empresa", async () => {
    // La consulta filtra por dueño, así que una búsqueda ajena no vuelve.
    busquedaFindFirst.mockResolvedValue(null);

    await cerrarBusqueda(datosDe({ busquedaId: "busqueda-ajena" }));

    expect(busquedaUpdate).not.toHaveBeenCalled();
  });

  it("busca la búsqueda filtrando por el dueño y la pone CERRADA", async () => {
    busquedaFindFirst.mockResolvedValue({ id: "busqueda-1", empresaId: "empresa-cloudforge" });

    await cerrarBusqueda(datosDe({ busquedaId: "busqueda-1" }));

    expect(busquedaFindFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          id: "busqueda-1",
          empresa: { userId: "user-empresa" },
        }),
      }),
    );
    expect(busquedaUpdate).toHaveBeenCalledWith({
      where: { id: "busqueda-1" },
      data: { estado: "CERRADA" },
    });
  });

  it("no hace nada con un id vacío", async () => {
    await cerrarBusqueda(datosDe({ busquedaId: "" }));

    expect(busquedaFindFirst).not.toHaveBeenCalled();
    expect(busquedaUpdate).not.toHaveBeenCalled();
  });
});
