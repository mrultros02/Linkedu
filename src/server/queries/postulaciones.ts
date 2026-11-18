// Las búsquedas publicadas por mi empresa y quién se ha postulado a cada una
// (docs/producto.md: "la empresa ve las postulaciones ordenadas por encaje").
//
// El orden y el porcentaje salen de `calcularEncaje` y `compararPorEncaje`,
// los mismos que el feed y la búsqueda: el encaje no se guarda y no puede
// decir una cosa aquí y otra allí.
import { calcularEncaje, compararPorEncaje, type Encaje, type HabilidadBasica } from "@/lib/encaje";
import type { UsuarioSesion, Visitante } from "@/server/auth/session";
import { db } from "@/server/db";
import { conversacionesCon } from "@/server/queries/mensajes";

export type BusquedaDeEmpresa = {
  id: string;
  titulo: string;
  descripcion: string;
  estado: string;
  modalidad: string | null;
  creadoEn: Date;
  sector: { codigo: string; nombre: string };
  habilidades: HabilidadBasica[];
  totalPostulaciones: number;
  /**
   * Postulaciones sin decidir (ENVIADA o VISTA): gente esperando respuesta.
   * No es lo mismo que "sin abrir": abrir la lista las marca como vistas,
   * pero eso no las resuelve. El número solo baja al aceptar o descartar.
   */
  pendientes: number;
};

export type PostulacionDetalle = {
  id: string;
  estado: string;
  mensaje: string | null;
  creadoEn: Date;
  profesional: {
    /** Id de PerfilProfesional, para enlazar a /perfil/[id]. */
    id: string;
    /** Id de cuenta, para el botón "Escribir". */
    userId: string;
    nombre: string;
    foto: string | null;
    titular: string;
    ubicacion: string | null;
    disponibilidad: string;
    sector: { codigo: string; nombre: string };
  };
  encaje: Encaje;
  /** Conversación que ya existe con esta persona, si la hay. */
  conversacionId: string | null;
};

export type VistaBusquedaEmpresa = {
  busqueda: BusquedaDeEmpresa;
  postulaciones: PostulacionDetalle[];
};

/** Tope de postulaciones que se traen de una búsqueda. Sin paginación todavía. */
const TOPE_POSTULACIONES = 100;

/**
 * Mis búsquedas, las abiertas primero y dentro de cada grupo la más reciente
 * arriba. `null` si la cuenta no es de empresa o no tiene su fila: quien
 * llama decide qué enseñar en ese caso.
 */
export async function listarBusquedasDeEmpresa(
  usuario: UsuarioSesion,
): Promise<BusquedaDeEmpresa[] | null> {
  if (usuario.tipoCuenta !== "EMPRESA") return null;

  const empresa = await db.empresa.findUnique({
    where: { userId: usuario.id },
    select: { id: true },
  });
  if (!empresa) return null;

  const filas = await db.busqueda.findMany({
    where: { empresaId: empresa.id },
    orderBy: [{ estado: "asc" }, { creadoEn: "desc" }],
    select: {
      id: true,
      titulo: true,
      descripcion: true,
      estado: true,
      modalidad: true,
      creadoEn: true,
      sector: { select: { codigo: true, nombre: true } },
      habilidadesRequeridas: { select: { habilidad: { select: { id: true, nombre: true } } } },
      _count: { select: { postulaciones: true } },
      postulaciones: { where: { estado: { in: ["ENVIADA", "VISTA"] } }, select: { id: true } },
    },
  });

  return filas.map((fila) => ({
    id: fila.id,
    titulo: fila.titulo,
    descripcion: fila.descripcion,
    estado: fila.estado,
    modalidad: fila.modalidad,
    creadoEn: fila.creadoEn,
    sector: fila.sector,
    habilidades: fila.habilidadesRequeridas.map((h) => h.habilidad),
    totalPostulaciones: fila._count.postulaciones,
    pendientes: fila.postulaciones.length,
  }));
}

/**
 * Una búsqueda mía con sus postulaciones, ordenadas por encaje. `null` si la
 * búsqueda no existe o no es de mi empresa: desde fuera, las dos cosas se ven
 * igual (404), así que un id ajeno no revela que esa búsqueda exista.
 *
 * Aquí no se filtra por la visibilidad del perfil, a diferencia de la
 * búsqueda y las sugerencias: quien se postula se está presentando a esta
 * empresa por voluntad propia, así que puede ver quién es aunque su perfil
 * sea privado para el resto (skill rgpd-privacidad: la persona ha iniciado
 * el contacto). Lo que no cambia es su perfil completo: ese sigue con su
 * propia regla de visibilidad.
 */
export async function obtenerBusquedaDeEmpresa(
  id: string,
  usuario: UsuarioSesion,
): Promise<VistaBusquedaEmpresa | null> {
  if (usuario.tipoCuenta !== "EMPRESA") return null;

  const fila = await db.busqueda.findFirst({
    where: { id, empresa: { userId: usuario.id } },
    select: {
      id: true,
      titulo: true,
      descripcion: true,
      estado: true,
      modalidad: true,
      creadoEn: true,
      sector: { select: { codigo: true, nombre: true } },
      habilidadesRequeridas: { select: { habilidad: { select: { id: true, nombre: true } } } },
      postulaciones: {
        take: TOPE_POSTULACIONES,
        select: {
          id: true,
          estado: true,
          mensaje: true,
          creadoEn: true,
          perfilProfesional: {
            select: {
              id: true,
              userId: true,
              titular: true,
              foto: true,
              ubicacion: true,
              disponibilidad: true,
              sector: { select: { codigo: true, nombre: true } },
              user: { select: { name: true, image: true } },
              // Todas sus habilidades: el encaje las compara todas, acotarlas
              // daría un porcentaje falso.
              habilidades: { select: { habilidad: { select: { id: true, nombre: true } } } },
            },
          },
        },
      },
    },
  });
  if (!fila) return null;

  const exigidas = fila.habilidadesRequeridas.map((h) => h.habilidad);

  // Una sola consulta para toda la lista, no una por ficha: así el botón
  // puede decir "Ver conversación" cuando ya se habló con esa persona.
  const conversaciones = await conversacionesCon(
    usuario,
    fila.postulaciones.map((p) => p.perfilProfesional.userId),
  );

  const postulaciones: PostulacionDetalle[] = fila.postulaciones
    .map((postulacion) => {
      const p = postulacion.perfilProfesional;
      return {
        id: postulacion.id,
        estado: postulacion.estado,
        mensaje: postulacion.mensaje,
        creadoEn: postulacion.creadoEn,
        profesional: {
          id: p.id,
          userId: p.userId,
          nombre: p.user.name,
          foto: p.foto ?? p.user.image,
          titular: p.titular,
          ubicacion: p.ubicacion,
          disponibilidad: p.disponibilidad,
          sector: p.sector,
        },
        encaje: calcularEncaje(
          exigidas,
          p.habilidades.map((h) => h.habilidad),
        ),
        conversacionId: conversaciones.get(p.userId) ?? null,
      };
    })
    .sort((a, b) =>
      compararPorEncaje(
        { encaje: a.encaje, nombre: a.profesional.nombre },
        { encaje: b.encaje, nombre: b.profesional.nombre },
      ),
    );

  const pendientes = postulaciones.filter((p) => p.estado === "ENVIADA" || p.estado === "VISTA").length;

  return {
    busqueda: {
      id: fila.id,
      titulo: fila.titulo,
      descripcion: fila.descripcion,
      estado: fila.estado,
      modalidad: fila.modalidad,
      creadoEn: fila.creadoEn,
      sector: fila.sector,
      habilidades: exigidas,
      totalPostulaciones: postulaciones.length,
      pendientes,
    },
    postulaciones,
  };
}

/**
 * Abrir la lista es verlas: las que seguían en ENVIADA pasan a VISTA, igual
 * que los mensajes se marcan como leídos al abrir el hilo. No se tocan las
 * que ya estén ACEPTADA o RECHAZADA.
 */
export async function marcarPostulacionesVistas(busquedaId: string): Promise<void> {
  await db.postulacion.updateMany({
    where: { busquedaId, estado: "ENVIADA" },
    data: { estado: "VISTA" },
  });
}

export type MiPostulacion = {
  id: string;
  estado: string;
  creadoEn: Date;
  busqueda: {
    id: string;
    titulo: string;
    estado: string;
    sector: { codigo: string; nombre: string };
  };
  empresa: { id: string; nombre: string; foto: string | null; verificada: boolean };
  encaje: Encaje;
};

/**
 * Mis postulaciones, la más reciente primero, con el estado en el que están
 * (docs/producto.md: el profesional ve en qué estado está la suya). El encaje
 * se recalcula al leer, como en todas partes: si la persona ha añadido
 * habilidades desde que se postuló, el porcentaje que ve es el de ahora.
 */
export async function listarMisPostulaciones(usuario: UsuarioSesion): Promise<MiPostulacion[] | null> {
  if (usuario.tipoCuenta !== "PROFESIONAL") return null;

  const perfil = await db.perfilProfesional.findUnique({
    where: { userId: usuario.id },
    select: {
      id: true,
      habilidades: { select: { habilidad: { select: { id: true, nombre: true } } } },
    },
  });
  if (!perfil) return null;

  const propias = perfil.habilidades.map((h) => h.habilidad);

  const filas = await db.postulacion.findMany({
    where: { perfilProfesionalId: perfil.id },
    orderBy: { creadoEn: "desc" },
    take: 50,
    select: {
      id: true,
      estado: true,
      creadoEn: true,
      busqueda: {
        select: {
          id: true,
          titulo: true,
          estado: true,
          sector: { select: { codigo: true, nombre: true } },
          habilidadesRequeridas: { select: { habilidad: { select: { id: true, nombre: true } } } },
          empresa: {
            select: {
              id: true,
              nombre: true,
              logo: true,
              verificada: true,
              user: { select: { image: true } },
            },
          },
        },
      },
    },
  });

  return filas.map((fila) => ({
    id: fila.id,
    estado: fila.estado,
    creadoEn: fila.creadoEn,
    busqueda: {
      id: fila.busqueda.id,
      titulo: fila.busqueda.titulo,
      estado: fila.busqueda.estado,
      sector: fila.busqueda.sector,
    },
    empresa: {
      id: fila.busqueda.empresa.id,
      nombre: fila.busqueda.empresa.nombre,
      foto: fila.busqueda.empresa.logo ?? fila.busqueda.empresa.user.image,
      verificada: fila.busqueda.empresa.verificada,
    },
    encaje: calcularEncaje(
      fila.busqueda.habilidadesRequeridas.map((h) => h.habilidad),
      propias,
    ),
  }));
}

export type BusquedaPublica = {
  id: string;
  titulo: string;
  descripcion: string;
  estado: string;
  modalidad: string | null;
  creadoEn: Date;
  sector: { codigo: string; nombre: string };
  habilidades: HabilidadBasica[];
  empresa: { id: string; nombre: string; foto: string | null; verificada: boolean };
  /** Encaje de quien mira, solo si es una cuenta de profesional. */
  encaje: Encaje | null;
  /** Si quien mira ya se postuló, con el estado en el que está su postulación. */
  miPostulacion: { estado: string } | null;
};

/**
 * La misma búsqueda, vista por quien NO es la empresa que la publicó: lo que
 * pide, quién la publica y el encaje de quien mira. Es pública —el feed ya
 * las enseña a cualquiera, incluido el invitado—, así que no hay nada que
 * ocultar aquí; lo que no sale es quién se ha postulado, que es de la empresa.
 */
export async function obtenerBusquedaPublica(
  id: string,
  visitante: Visitante,
): Promise<BusquedaPublica | null> {
  const fila = await db.busqueda.findUnique({
    where: { id },
    select: {
      id: true,
      titulo: true,
      descripcion: true,
      estado: true,
      modalidad: true,
      creadoEn: true,
      sector: { select: { codigo: true, nombre: true } },
      habilidadesRequeridas: { select: { habilidad: { select: { id: true, nombre: true } } } },
      empresa: {
        select: {
          id: true,
          nombre: true,
          logo: true,
          verificada: true,
          user: { select: { image: true } },
        },
      },
    },
  });
  if (!fila) return null;

  const exigidas = fila.habilidadesRequeridas.map((h) => h.habilidad);

  let encaje: Encaje | null = null;
  let miPostulacion: { estado: string } | null = null;

  if (visitante.tipo === "usuario" && visitante.usuario.tipoCuenta === "PROFESIONAL") {
    const perfil = await db.perfilProfesional.findUnique({
      where: { userId: visitante.usuario.id },
      select: {
        id: true,
        habilidades: { select: { habilidad: { select: { id: true, nombre: true } } } },
      },
    });
    if (perfil) {
      encaje = calcularEncaje(
        exigidas,
        perfil.habilidades.map((h) => h.habilidad),
      );
      miPostulacion = await db.postulacion.findUnique({
        where: { busquedaId_perfilProfesionalId: { busquedaId: id, perfilProfesionalId: perfil.id } },
        select: { estado: true },
      });
    }
  }

  return {
    id: fila.id,
    titulo: fila.titulo,
    descripcion: fila.descripcion,
    estado: fila.estado,
    modalidad: fila.modalidad,
    creadoEn: fila.creadoEn,
    sector: fila.sector,
    habilidades: exigidas,
    empresa: {
      id: fila.empresa.id,
      nombre: fila.empresa.nombre,
      foto: fila.empresa.logo ?? fila.empresa.user.image,
      verificada: fila.empresa.verificada,
    },
    encaje,
    miPostulacion,
  };
}
