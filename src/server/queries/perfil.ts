// Tarjeta de "mi perfil" en la columna derecha de la portada, y las consultas
// de la vista de perfil completa (profesional y empresa).
//
// El **recuento** de visitas lo ve cualquiera, también una cuenta gratuita; lo
// que es premium es la **lista** de quién ha entrado, y eso lo decide
// `/visitas` (docs/producto.md).
import { calcularEncaje, type HabilidadBasica } from "@/lib/encaje";
import type { Visitante, UsuarioSesion } from "@/server/auth/session";
import { puedeVerContacto } from "@/server/auth/session";
import { db } from "@/server/db";

export type ResumenPerfilPropio =
  | {
      tipo: "PROFESIONAL";
      nombre: string;
      titular: string;
      foto: string | null;
      sectorCodigo: string;
      conexiones: number;
      visitas: number;
    }
  | {
      tipo: "EMPRESA";
      nombre: string;
      descripcion: string | null;
      foto: string | null;
      sectores: { codigo: string; nombre: string }[];
      verificada: boolean;
      visitas: number;
      /**
       * Gente esperando respuesta en sus búsquedas abiertas: postulaciones
       * sin decidir (ENVIADA o VISTA). Haberlas abierto no es haberlas
       * resuelto, así que el número solo baja al aceptar o descartar.
       */
      postulacionesPendientes: number;
    };

export async function obtenerResumenPerfilPropio(
  usuario: UsuarioSesion,
): Promise<ResumenPerfilPropio | null> {
  if (usuario.tipoCuenta === "PROFESIONAL") {
    const perfil = await db.perfilProfesional.findUnique({
      where: { userId: usuario.id },
      select: { id: true, titular: true, foto: true, sector: { select: { codigo: true } } },
    });
    if (!perfil) return null;

    const conexiones = await db.conexion.count({
      where: { estado: "ACEPTADA", OR: [{ solicitanteId: perfil.id }, { receptorId: perfil.id }] },
    });
    const visitas = await db.visitaPerfil.count({ where: { perfilProfesionalId: perfil.id } });

    return {
      tipo: "PROFESIONAL",
      nombre: usuario.name,
      titular: perfil.titular,
      foto: perfil.foto ?? usuario.image,
      sectorCodigo: perfil.sector.codigo,
      conexiones,
      visitas,
    };
  }

  const empresa = await db.empresa.findUnique({
    where: { userId: usuario.id },
    select: {
      id: true,
      nombre: true,
      descripcion: true,
      logo: true,
      verificada: true,
      sectores: { select: { sector: { select: { codigo: true, nombre: true } } } },
    },
  });
  if (!empresa) return null;

  const [visitas, postulacionesPendientes] = await Promise.all([
    db.visitaPerfil.count({ where: { empresaId: empresa.id } }),
    db.postulacion.count({
      where: {
        estado: { in: ["ENVIADA", "VISTA"] },
        busqueda: { empresaId: empresa.id, estado: "ABIERTA" },
      },
    }),
  ]);

  return {
    tipo: "EMPRESA",
    nombre: empresa.nombre,
    descripcion: empresa.descripcion,
    foto: empresa.logo ?? usuario.image,
    sectores: empresa.sectores.map((s) => s.sector),
    verificada: empresa.verificada,
    visitas,
    postulacionesPendientes,
  };
}

/** Ruta del propio perfil, para enlazar "Mi perfil" sin tener que adivinar el id. */
export async function obtenerRutaPerfilPropio(usuario: UsuarioSesion): Promise<string | null> {
  if (usuario.tipoCuenta === "PROFESIONAL") {
    const perfil = await db.perfilProfesional.findUnique({
      where: { userId: usuario.id },
      select: { id: true },
    });
    return perfil ? `/perfil/${perfil.id}` : null;
  }

  const empresa = await db.empresa.findUnique({
    where: { userId: usuario.id },
    select: { id: true },
  });
  return empresa ? `/empresa/${empresa.id}` : null;
}

// ─────────────────────────────────────────────────────────────────────────
// Vista de perfil de profesional (sin edición).
// ─────────────────────────────────────────────────────────────────────────

export type HabilidadConNivel = { id: string; nombre: string; nivel: string };
export type CertificacionDetalle = {
  id: string;
  nombre: string;
  emisor: string;
  fechaObtencion: Date;
  fechaExpiracion: Date | null;
};
export type CursoProfesionalDetalle = {
  id: string;
  titulo: string;
  modalidad: string;
  empresaNombre: string;
};

export type PerfilProfesionalDetalle = {
  id: string;
  userId: string;
  nombre: string;
  foto: string | null;
  titular: string;
  resumen: string | null;
  ubicacion: string | null;
  sector: { codigo: string; nombre: string };
  disponibilidad: string;
  habilidades: HabilidadConNivel[];
  certificaciones: CertificacionDetalle[];
  cursosImpartidos: CursoProfesionalDetalle[];
  cursosCreados: CursoProfesionalDetalle[];
  conexionesAceptadas: number;
  /** Null cuando quien mira no puede ver datos de contacto (invitado). */
  correo: string | null;
};

/** Estado de la relación entre quien mira y este perfil. "NO_APLICA" si quien mira no es un profesional (o no tiene cuenta). */
export type EstadoConexionVisitante = "PROPIO" | "ACEPTADA" | "PENDIENTE" | "NINGUNA" | "NO_APLICA";

export type VistaPerfilProfesional = {
  perfil: PerfilProfesionalDetalle;
  propio: boolean;
  estadoConexion: EstadoConexionVisitante;
  /** El id de PerfilProfesional de quien mira, para rellenar el formulario de Conectar. */
  perfilVisitanteId: string | null;
};

export type ResultadoPerfilProfesional = { ok: true; vista: VistaPerfilProfesional } | { ok: false };

/**
 * Comprueba la visibilidad (skill rgpd-privacidad): PUBLICO lo ve cualquiera,
 * SOLO_EMPRESAS_VERIFICADAS solo una cuenta de empresa verificada, PRIVADO
 * solo el dueño. Se hace en una consulta aparte y mínima, para no traer el
 * resto del perfil cuando el acceso se va a denegar.
 */
async function puedeVerPerfilProfesional(
  base: { userId: string; visibilidad: string },
  visitante: Visitante,
  propio: boolean,
): Promise<boolean> {
  if (propio) return true;
  if (base.visibilidad === "PUBLICO") return true;
  if (base.visibilidad === "PRIVADO") return false;

  // SOLO_EMPRESAS_VERIFICADAS
  if (visitante.tipo !== "usuario" || visitante.usuario.tipoCuenta !== "EMPRESA") return false;
  const empresa = await db.empresa.findUnique({
    where: { userId: visitante.usuario.id },
    select: { verificada: true },
  });
  return empresa?.verificada === true;
}

function mapearCursosProfesional(
  filas: { roles: string[]; curso: { id: string; titulo: string; modalidad: string; empresa: { nombre: string } } }[],
  rol: "IMPARTIDO" | "CREADO",
): CursoProfesionalDetalle[] {
  return filas
    .filter((fila) => fila.roles.includes(rol))
    .map((fila) => ({
      id: fila.curso.id,
      titulo: fila.curso.titulo,
      modalidad: fila.curso.modalidad,
      empresaNombre: fila.curso.empresa.nombre,
    }));
}

// Los sub-listados del perfil (habilidades, certificaciones, cursos) se
// acotan con `take`: no hay edición en esta pantalla, así que no pueden
// crecer sin límite como el feed o una búsqueda, pero igualmente se evita
// traer una lista sin tope.
const TOPE_LISTA_PERFIL = 30;

/**
 * Datos completos del perfil, solo cuando ya se ha comprobado el acceso. El
 * correo no está en esta selección a propósito: se busca aparte, con
 * `cargarCorreoSiPermitido`, para que la consulta de quien no puede ver
 * datos de contacto no lo traiga en ningún caso.
 */
async function cargarDetallePerfilProfesional(id: string) {
  return db.perfilProfesional.findUnique({
    where: { id },
    select: {
      id: true,
      userId: true,
      titular: true,
      resumen: true,
      ubicacion: true,
      foto: true,
      disponibilidad: true,
      sector: { select: { codigo: true, nombre: true } },
      user: { select: { name: true, image: true } },
      habilidades: {
        take: TOPE_LISTA_PERFIL,
        orderBy: { habilidad: { nombre: "asc" } },
        select: { nivel: true, habilidad: { select: { id: true, nombre: true } } },
      },
      certificaciones: {
        take: TOPE_LISTA_PERFIL,
        orderBy: { fechaObtencion: "desc" },
        select: { id: true, nombre: true, emisor: true, fechaObtencion: true, fechaExpiracion: true },
      },
      cursos: {
        take: TOPE_LISTA_PERFIL,
        select: {
          roles: true,
          curso: { select: { id: true, titulo: true, modalidad: true, empresa: { select: { nombre: true } } } },
        },
      },
    },
  });
}

/**
 * El correo solo se selecciona (no solo se oculta al pintar) cuando
 * `incluirCorreo` es true: así un invitado nunca llega a tener ese dato en
 * memoria del servidor, ni por error en una pantalla futura que reutilice
 * `cargarDetallePerfilProfesional` sin pasar por aquí.
 */
async function cargarCorreoSiPermitido(userId: string, incluirCorreo: boolean): Promise<string | null> {
  if (!incluirCorreo) return null;
  const usuario = await db.user.findUnique({ where: { id: userId }, select: { email: true } });
  return usuario?.email ?? null;
}

/**
 * Vista completa de un perfil de profesional, respetando su `visibilidad` y
 * ocultando el correo a quien no puede ver datos de contacto (invitado).
 * Devuelve `null` si el id no existe (404); `{ ok: false }` si existe pero
 * quien mira no tiene permiso (sin filtrar nada de su contenido).
 */
export async function obtenerVistaPerfilProfesional(
  id: string,
  visitante: Visitante,
): Promise<ResultadoPerfilProfesional | null> {
  const base = await db.perfilProfesional.findUnique({
    where: { id },
    select: { userId: true, visibilidad: true },
  });
  if (!base) return null;

  const propio = visitante.tipo === "usuario" && visitante.usuario.id === base.userId;
  const permitido = await puedeVerPerfilProfesional(base, visitante, propio);
  if (!permitido) return { ok: false };

  const fila = await cargarDetallePerfilProfesional(id);
  if (!fila) return null;

  const correo = await cargarCorreoSiPermitido(fila.userId, puedeVerContacto(visitante));

  const conexionesAceptadas = await db.conexion.count({
    where: { estado: "ACEPTADA", OR: [{ solicitanteId: id }, { receptorId: id }] },
  });

  let estadoConexion: EstadoConexionVisitante = "NO_APLICA";
  let perfilVisitanteId: string | null = null;

  if (propio) {
    estadoConexion = "PROPIO";
  } else if (visitante.tipo === "usuario" && visitante.usuario.tipoCuenta === "PROFESIONAL") {
    const miPerfil = await db.perfilProfesional.findUnique({
      where: { userId: visitante.usuario.id },
      select: { id: true },
    });
    perfilVisitanteId = miPerfil?.id ?? null;

    if (perfilVisitanteId) {
      const conexion = await db.conexion.findFirst({
        where: {
          OR: [
            { solicitanteId: perfilVisitanteId, receptorId: id },
            { solicitanteId: id, receptorId: perfilVisitanteId },
          ],
        },
        select: { estado: true },
      });
      estadoConexion = conexion ? (conexion.estado === "ACEPTADA" ? "ACEPTADA" : "PENDIENTE") : "NINGUNA";
    }
  }

  const perfil: PerfilProfesionalDetalle = {
    id,
    userId: fila.userId,
    nombre: fila.user.name,
    foto: fila.foto ?? fila.user.image,
    titular: fila.titular,
    resumen: fila.resumen,
    ubicacion: fila.ubicacion,
    sector: fila.sector,
    disponibilidad: fila.disponibilidad,
    habilidades: fila.habilidades.map((h) => ({ id: h.habilidad.id, nombre: h.habilidad.nombre, nivel: h.nivel })),
    certificaciones: fila.certificaciones,
    cursosImpartidos: mapearCursosProfesional(fila.cursos, "IMPARTIDO"),
    cursosCreados: mapearCursosProfesional(fila.cursos, "CREADO"),
    conexionesAceptadas,
    correo,
  };

  return { ok: true, vista: { perfil, propio, estadoConexion, perfilVisitanteId } };
}

// ─────────────────────────────────────────────────────────────────────────
// Vista de perfil de empresa (sin edición). No tiene control de visibilidad
// propio (solo lo tiene PerfilProfesional): descripción, sectores, web,
// cursos, alianzas aceptadas y búsquedas abiertas son siempre públicos
// (docs/producto.md: "la web es pública"; no hay más datos de contacto que
// mostrar u ocultar en el perfil de empresa).
// ─────────────────────────────────────────────────────────────────────────

export type CursoEmpresaDetalle = {
  id: string;
  titulo: string;
  descripcion: string | null;
  modalidad: string;
  sectorCodigo: string;
};

export type AlianzaEmpresaDetalle = { id: string; empresaId: string; nombre: string; foto: string | null };

export type BusquedaAbiertaDetalle = {
  id: string;
  titulo: string;
  descripcion: string;
  modalidad: string | null;
  habilidades: { id: string; nombre: string }[];
  /** Encaje con quien mira, solo si es una cuenta de profesional (mismo cálculo que el feed, src/lib/encaje.ts). */
  encajePorcentaje: number | null;
};

export type EmpresaDetalle = {
  id: string;
  userId: string;
  nombre: string;
  foto: string | null;
  descripcion: string | null;
  web: string;
  verificada: boolean;
  sectores: { codigo: string; nombre: string }[];
  cursos: CursoEmpresaDetalle[];
  alianzas: AlianzaEmpresaDetalle[];
  busquedasAbiertas: BusquedaAbiertaDetalle[];
};

export type VistaEmpresa = {
  empresa: EmpresaDetalle;
  propia: boolean;
  /** Si quien mira es un profesional, si ya sigue a esta empresa. */
  siguiendo: boolean;
};

/** Vista completa de un perfil de empresa. `null` si el id no existe (404). */
export async function obtenerVistaEmpresa(id: string, visitante: Visitante): Promise<VistaEmpresa | null> {
  const fila = await db.empresa.findUnique({
    where: { id },
    select: {
      id: true,
      userId: true,
      nombre: true,
      descripcion: true,
      web: true,
      logo: true,
      verificada: true,
      user: { select: { image: true } },
      sectores: {
        select: { sector: { select: { codigo: true, nombre: true } } },
        orderBy: { id: "asc" },
      },
      cursos: {
        take: TOPE_LISTA_PERFIL,
        orderBy: { creadoEn: "desc" },
        select: { id: true, titulo: true, descripcion: true, modalidad: true, sector: { select: { codigo: true } } },
      },
      alianzasComoA: {
        where: { estado: "ACEPTADA" },
        take: TOPE_LISTA_PERFIL,
        select: { id: true, empresaB: { select: { id: true, nombre: true, logo: true, user: { select: { image: true } } } } },
      },
      alianzasComoB: {
        where: { estado: "ACEPTADA" },
        take: TOPE_LISTA_PERFIL,
        select: { id: true, empresaA: { select: { id: true, nombre: true, logo: true, user: { select: { image: true } } } } },
      },
      busquedas: {
        where: { estado: "ABIERTA" },
        take: TOPE_LISTA_PERFIL,
        orderBy: { creadoEn: "desc" },
        select: {
          id: true,
          titulo: true,
          descripcion: true,
          modalidad: true,
          habilidadesRequeridas: { select: { habilidad: { select: { id: true, nombre: true } } } },
        },
      },
    },
  });
  if (!fila) return null;

  const propia = visitante.tipo === "usuario" && visitante.usuario.id === fila.userId;

  let siguiendo = false;
  let esProfesionalViendo = false;
  let habilidadesVisitante: HabilidadBasica[] = [];
  if (!propia && visitante.tipo === "usuario" && visitante.usuario.tipoCuenta === "PROFESIONAL") {
    esProfesionalViendo = true;
    const perfil = await db.perfilProfesional.findUnique({
      where: { userId: visitante.usuario.id },
      select: { id: true, habilidades: { select: { habilidad: { select: { id: true, nombre: true } } } } },
    });
    if (perfil) {
      habilidadesVisitante = perfil.habilidades.map((h) => h.habilidad);
      const seguimiento = await db.seguimientoEmpresa.findUnique({
        where: { profesionalId_empresaId: { profesionalId: perfil.id, empresaId: id } },
        select: { id: true },
      });
      siguiendo = seguimiento != null;
    }
  }

  const alianzas: AlianzaEmpresaDetalle[] = [
    ...fila.alianzasComoA.map((a) => ({
      id: a.id,
      empresaId: a.empresaB.id,
      nombre: a.empresaB.nombre,
      foto: a.empresaB.logo ?? a.empresaB.user.image,
    })),
    ...fila.alianzasComoB.map((a) => ({
      id: a.id,
      empresaId: a.empresaA.id,
      nombre: a.empresaA.nombre,
      foto: a.empresaA.logo ?? a.empresaA.user.image,
    })),
  ];

  const empresa: EmpresaDetalle = {
    id: fila.id,
    userId: fila.userId,
    nombre: fila.nombre,
    foto: fila.logo ?? fila.user.image,
    descripcion: fila.descripcion,
    web: fila.web,
    verificada: fila.verificada,
    sectores: fila.sectores.map((s) => s.sector),
    cursos: fila.cursos.map((c) => ({
      id: c.id,
      titulo: c.titulo,
      descripcion: c.descripcion,
      modalidad: c.modalidad,
      sectorCodigo: c.sector.codigo,
    })),
    alianzas,
    busquedasAbiertas: fila.busquedas.map((b) => {
      const habilidades = b.habilidadesRequeridas.map((h) => h.habilidad);
      return {
        id: b.id,
        titulo: b.titulo,
        descripcion: b.descripcion,
        modalidad: b.modalidad,
        habilidades,
        encajePorcentaje: esProfesionalViendo ? calcularEncaje(habilidades, habilidadesVisitante).porcentaje : null,
      };
    }),
  };

  return { empresa, propia, siguiendo };
}
