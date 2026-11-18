import { describe, expect, it } from "vitest";

import { MAXIMO_TEXTO } from "@/lib/filtro-sector";
import {
  construirUrlBusqueda,
  encajeMinimoDeParametros,
  filtrosDeParametros,
  habilidadesDeParametros,
  hayFiltrosPropios,
  MAXIMO_HABILIDADES,
  urlDePestana,
  urlSinHabilidad,
  type FiltrosBusqueda,
} from "@/lib/filtros-busqueda";

const SIN_FILTROS: FiltrosBusqueda = {
  tipo: "formadores",
  sector: null,
  texto: "",
  habilidades: [],
  encajeMinimo: 0,
  soloVerificadas: false,
  pagina: 1,
};

describe("habilidadesDeParametros", () => {
  it("lee una sola habilidad y también varias repetidas en la URL", () => {
    expect(habilidadesDeParametros({ habilidad: "aws" })).toEqual(["aws"]);
    expect(habilidadesDeParametros({ habilidad: ["aws", "docker"] })).toEqual(["aws", "docker"]);
  });

  it("quita repetidas y vacías", () => {
    expect(habilidadesDeParametros({ habilidad: ["aws", "aws", " ", "docker"] })).toEqual([
      "aws",
      "docker",
    ]);
  });

  it("sin el parámetro, ninguna", () => {
    expect(habilidadesDeParametros({})).toEqual([]);
    expect(habilidadesDeParametros(undefined)).toEqual([]);
  });

  it("corta en el tope: una URL con 50 habilidades no hunde el encaje de todos", () => {
    const muchas = Array.from({ length: 50 }, (_, i) => `habilidad-${i}`);
    expect(habilidadesDeParametros({ habilidad: muchas })).toHaveLength(MAXIMO_HABILIDADES);
  });
});

describe("encajeMinimoDeParametros", () => {
  it("acepta las opciones del desplegable", () => {
    expect(encajeMinimoDeParametros({ encajeMin: "60" })).toBe(60);
    expect(encajeMinimoDeParametros({ encajeMin: "100" })).toBe(100);
  });

  it("ignora un valor inventado, igual que un sector inventado", () => {
    expect(encajeMinimoDeParametros({ encajeMin: "37" })).toBe(0);
    expect(encajeMinimoDeParametros({ encajeMin: "muchísimo" })).toBe(0);
    expect(encajeMinimoDeParametros({ encajeMin: "-20" })).toBe(0);
    expect(encajeMinimoDeParametros({})).toBe(0);
  });
});

describe("filtrosDeParametros", () => {
  it("lee los cinco filtros de la URL", () => {
    expect(
      filtrosDeParametros({
        sector: "cloud-devops",
        q: "  mateo ",
        habilidad: ["kubernetes", "terraform"],
        encajeMin: "80",
        pagina: "2",
      }),
    ).toEqual({
      tipo: "formadores",
      sector: "cloud-devops",
      texto: "mateo",
      habilidades: ["kubernetes", "terraform"],
      encajeMinimo: 80,
      soloVerificadas: false,
      pagina: 2,
    });
  });

  it("una URL vacía no filtra nada", () => {
    expect(filtrosDeParametros({})).toEqual(SIN_FILTROS);
  });

  it("corta un texto desmedido antes de que llegue a la consulta", () => {
    const largo = "a".repeat(500);
    expect(filtrosDeParametros({ q: largo }).texto).toHaveLength(MAXIMO_TEXTO);
  });
});

describe("construirUrlBusqueda", () => {
  it("sin filtros, la URL queda limpia", () => {
    expect(construirUrlBusqueda(SIN_FILTROS)).toBe("/buscar");
  });

  it("escribe cada habilidad como un parámetro repetido", () => {
    const url = construirUrlBusqueda({
      ...SIN_FILTROS,
      sector: "ciberseguridad",
      habilidades: ["linux", "hacking-etico"],
      encajeMinimo: 60,
    });
    expect(url).toBe(
      "/buscar?sector=ciberseguridad&habilidad=linux&habilidad=hacking-etico&encajeMin=60",
    );
  });

  it("la página 1 no se escribe; la 2 sí", () => {
    expect(construirUrlBusqueda(SIN_FILTROS, { pagina: 1 })).toBe("/buscar");
    expect(construirUrlBusqueda(SIN_FILTROS, { pagina: 2 })).toBe("/buscar?pagina=2");
  });

  it("paginar conserva todos los filtros", () => {
    const filtros: FiltrosBusqueda = {
      ...SIN_FILTROS,
      sector: "datos-ia",
      texto: "python",
      habilidades: ["sql"],
      encajeMinimo: 40,
    };
    expect(construirUrlBusqueda(filtros, { pagina: 3 })).toBe(
      "/buscar?sector=datos-ia&q=python&habilidad=sql&encajeMin=40&pagina=3",
    );
  });
});

describe("urlSinHabilidad", () => {
  it("quita solo esa habilidad y vuelve a la primera página", () => {
    const filtros: FiltrosBusqueda = {
      ...SIN_FILTROS,
      habilidades: ["aws", "docker", "terraform"],
      pagina: 4,
    };
    expect(urlSinHabilidad(filtros, "docker")).toBe("/buscar?habilidad=aws&habilidad=terraform");
  });
});

describe("hayFiltrosPropios", () => {
  it("el sector de la barra superior no cuenta como filtro de la pantalla", () => {
    expect(hayFiltrosPropios({ ...SIN_FILTROS, sector: "datos-ia" })).toBe(false);
  });

  it("el texto, las habilidades y el encaje mínimo sí cuentan", () => {
    expect(hayFiltrosPropios({ ...SIN_FILTROS, texto: "ana" })).toBe(true);
    expect(hayFiltrosPropios({ ...SIN_FILTROS, habilidades: ["aws"] })).toBe(true);
    expect(hayFiltrosPropios({ ...SIN_FILTROS, encajeMinimo: 60 })).toBe(true);
  });
});

describe("pestañas de la búsqueda", () => {
  it("formadores es la pestaña por defecto y no ensucia la URL", () => {
    expect(filtrosDeParametros({}).tipo).toBe("formadores");
    expect(filtrosDeParametros({ tipo: "inventada" }).tipo).toBe("formadores");
    expect(construirUrlBusqueda(SIN_FILTROS, { tipo: "formadores" })).toBe("/buscar");
  });

  it("la pestaña de empresas sí viaja, con su propio filtro", () => {
    expect(
      construirUrlBusqueda(SIN_FILTROS, { tipo: "empresas", soloVerificadas: true }),
    ).toBe("/buscar?tipo=empresas&verificadas=1");
  });

  it("cada filtro solo viaja en la pestaña donde existe", () => {
    const conTodo: FiltrosBusqueda = {
      ...SIN_FILTROS,
      habilidades: ["aws"],
      encajeMinimo: 60,
      soloVerificadas: true,
    };
    // En formadores no aparece "verificadas"...
    expect(construirUrlBusqueda(conTodo)).toBe("/buscar?habilidad=aws&encajeMin=60");
    // ...y en empresas no aparecen las habilidades ni el encaje.
    expect(construirUrlBusqueda(conTodo, { tipo: "empresas" })).toBe(
      "/buscar?tipo=empresas&verificadas=1",
    );
  });

  it("cambiar de pestaña conserva el sector y el texto, y vuelve a la página 1", () => {
    const filtros: FiltrosBusqueda = {
      ...SIN_FILTROS,
      sector: "datos-ia",
      texto: "python",
      habilidades: ["sql"],
      pagina: 3,
    };
    expect(urlDePestana(filtros, "empresas")).toBe("/buscar?tipo=empresas&sector=datos-ia&q=python");
  });

  it("hayFiltrosPropios mira los de la pestaña en la que estás", () => {
    expect(hayFiltrosPropios({ ...SIN_FILTROS, habilidades: ["aws"] })).toBe(true);
    expect(hayFiltrosPropios({ ...SIN_FILTROS, tipo: "empresas", habilidades: ["aws"] })).toBe(false);
    expect(hayFiltrosPropios({ ...SIN_FILTROS, tipo: "empresas", soloVerificadas: true })).toBe(true);
    expect(hayFiltrosPropios({ ...SIN_FILTROS, soloVerificadas: true })).toBe(false);
  });
});
