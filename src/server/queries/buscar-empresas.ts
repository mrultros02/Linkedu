// Pestaña "Empresas" de la búsqueda: un formador busca con quién trabajar.
// El reverso de `buscar-profesionales.ts`, y a propósito más sencillo: una
// empresa no tiene habilidades, así que aquí no hay encaje que calcular.
import type { FiltrosBusqueda } from "@/lib/filtros-busqueda";
import { db } from "@/server/db";

/**
 * Cuántas empresas se traen para ordenar en memoria. El número de búsquedas
 * abiertas es un recuento filtrado y no se puede ordenar por él en SQL, así
 * que se hace aquí, igual que con el encaje en la búsqueda de formadores.
 */
export const TOPE_EMPRESAS = 200;

export const POR_PAGINA = 20;

export type EmpresaEncontrada = {
  id: string;
  userId: string;
  nombre: string;
  foto: string | null;
  descripcion: string | null;
  verificada: boolean;
  sectores: { codigo: string; nombre: string }[];
  /** Lo que de verdad le interesa a un formador: si hay dónde postularse. */
  busquedasAbiertas: number;
};

export type ResultadoBusquedaEmpresas = {
  empresas: EmpresaEncontrada[];
  pagina: number;
  totalPaginas: number;
  total: number;
  topeAlcanzado: boolean;
};

export async function buscarEmpresas(filtros: FiltrosBusqueda): Promise<ResultadoBusquedaEmpresas> {
  const filas = await db.empresa.findMany({
    where: {
      ...(filtros.soloVerificadas ? { verificada: true } : {}),
      ...(filtros.sector ? { sectores: { some: { sector: { codigo: filtros.sector } } } } : {}),
      ...(filtros.texto
        ? {
            OR: [
              { nombre: { contains: filtros.texto, mode: "insensitive" as const } },
              { descripcion: { contains: filtros.texto, mode: "insensitive" as const } },
            ],
          }
        : {}),
    },
    take: TOPE_EMPRESAS,
    orderBy: { nombre: "asc" },
    select: {
      id: true,
      userId: true,
      nombre: true,
      descripcion: true,
      logo: true,
      verificada: true,
      user: { select: { image: true } },
      sectores: { select: { sector: { select: { codigo: true, nombre: true } } } },
      _count: { select: { busquedas: { where: { estado: "ABIERTA" } } } },
    },
  });

  const empresas: EmpresaEncontrada[] = filas.map((fila) => ({
    id: fila.id,
    userId: fila.userId,
    nombre: fila.nombre,
    foto: fila.logo ?? fila.user.image,
    descripcion: fila.descripcion,
    verificada: fila.verificada,
    sectores: fila.sectores.map((s) => s.sector),
    busquedasAbiertas: fila._count.busquedas,
  }));

  // Primero quien tiene dónde postularse, y a igualdad, por nombre: es el
  // orden que responde a la pregunta con la que se entra en esta pestaña.
  empresas.sort(
    (a, b) => b.busquedasAbiertas - a.busquedasAbiertas || a.nombre.localeCompare(b.nombre, "es"),
  );

  const total = empresas.length;
  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const pagina = Math.min(Math.max(1, filtros.pagina), totalPaginas);
  const inicio = (pagina - 1) * POR_PAGINA;

  return {
    empresas: empresas.slice(inicio, inicio + POR_PAGINA),
    pagina,
    totalPaginas,
    total,
    topeAlcanzado: filas.length === TOPE_EMPRESAS,
  };
}
