// Lectura del feed de la portada: mezcla de los 4 tipos de publicación,
// ordenada con `puntuar()` (docs/producto.md, src/lib/feed-score.ts).
// El invitado puede leer todo esto: no hay datos de contacto en una
// publicación, así que no hace falta ocultar nada por tipo de visitante aquí.
import type { TipoPublicacion } from "@/generated/prisma/enums";
import { calcularEncaje, type Encaje, type HabilidadBasica } from "@/lib/encaje";
import { edadEnDias, puntuar } from "@/lib/feed-score";
import { VENTANA } from "@/lib/feed-pesos";
import type { CodigoSector } from "@/lib/sectores";
import type { Visitante } from "@/server/auth/session";
import { db } from "@/server/db";

export type AutorFeed = {
  id: string;
  nombre: string;
  foto: string | null;
  tipoCuenta: "PROFESIONAL" | "EMPRESA";
  verificada: boolean;
  /** Ruta a su perfil (/perfil/[id] o /empresa/[id]). Null si, por lo que sea, no tiene fila de dominio todavía. */
  rutaPerfil: string | null;
};

export type PublicacionFeed = {
  id: string;
  tipo: TipoPublicacion;
  contenido: string;
  imagenUrl: string | null;
  imagenTextoAlternativo: string | null;
  creadoEn: Date;
  autor: AutorFeed;
  sector: { codigo: string; nombre: string };
  totalMeGusta: number;
  meGustaDelVisitante: boolean;
  totalComentarios: number;
  comentarios: { id: string; autorNombre: string; contenido: string }[];
  curso: { titulo: string; modalidad: string } | null;
  certificacion: { nombre: string; emisor: string } | null;
  busqueda:
    | {
        id: string;
        titulo: string;
        estado: string;
        /** La pone la empresa al publicar la búsqueda; puede no indicarla. */
        modalidad: string | null;
        habilidades: HabilidadBasica[];
        encaje: Encaje | null;
        /** Mi postulación a esta búsqueda, con su estado. Null si no me he postulado. */
        miPostulacion: { estado: string } | null;
      }
    | null;
};

export type ResultadoFeed = {
  publicaciones: PublicacionFeed[];
  pagina: number;
  totalPaginas: number;
  total: number;
};

type ContextoVisitante = {
  sectorCodigo: string | null;
  perfilProfesionalId: string | null;
  habilidadesPropias: HabilidadBasica[];
  usuariosRelacionados: Set<string>;
};

const CONTEXTO_VACIO: ContextoVisitante = {
  sectorCodigo: null,
  perfilProfesionalId: null,
  habilidadesPropias: [],
  usuariosRelacionados: new Set(),
};

async function obtenerContextoVisitante(visitante: Visitante): Promise<ContextoVisitante> {
  if (visitante.tipo !== "usuario") return CONTEXTO_VACIO;
  const { usuario } = visitante;

  if (usuario.tipoCuenta === "PROFESIONAL") {
    const perfil = await db.perfilProfesional.findUnique({
      where: { userId: usuario.id },
      select: {
        id: true,
        sector: { select: { codigo: true } },
        habilidades: { select: { habilidad: { select: { id: true, nombre: true } } } },
        conexionesEnviadas: {
          where: { estado: "ACEPTADA" },
          select: { receptor: { select: { userId: true } } },
        },
        conexionesRecibidas: {
          where: { estado: "ACEPTADA" },
          select: { solicitante: { select: { userId: true } } },
        },
        empresasSeguidas: { select: { empresa: { select: { userId: true } } } },
      },
    });
    if (!perfil) return CONTEXTO_VACIO;

    const relacionados = new Set<string>();
    for (const c of perfil.conexionesEnviadas) relacionados.add(c.receptor.userId);
    for (const c of perfil.conexionesRecibidas) relacionados.add(c.solicitante.userId);
    for (const s of perfil.empresasSeguidas) relacionados.add(s.empresa.userId);

    return {
      sectorCodigo: perfil.sector.codigo,
      perfilProfesionalId: perfil.id,
      habilidadesPropias: perfil.habilidades.map((h) => h.habilidad),
      usuariosRelacionados: relacionados,
    };
  }

  const empresa = await db.empresa.findUnique({
    where: { userId: usuario.id },
    select: {
      sectores: { select: { sector: { select: { codigo: true } } }, orderBy: { id: "asc" } },
      siguiendo: { select: { seguida: { select: { userId: true } } } },
    },
  });
  if (!empresa) return CONTEXTO_VACIO;

  const relacionados = new Set<string>();
  for (const s of empresa.siguiendo) relacionados.add(s.seguida.userId);

  return {
    sectorCodigo: empresa.sectores[0]?.sector.codigo ?? null,
    perfilProfesionalId: null,
    habilidadesPropias: [],
    usuariosRelacionados: relacionados,
  };
}

export async function obtenerFeed(opciones: {
  visitante: Visitante;
  sector: CodigoSector | null;
  pagina: number;
}): Promise<ResultadoFeed> {
  const ahora = new Date();
  const desde = new Date(ahora.getTime() - VENTANA.dias * 24 * 60 * 60 * 1000);

  const sectorFiltro = opciones.sector
    ? await db.sector.findUnique({ where: { codigo: opciones.sector }, select: { id: true } })
    : null;

  const [filas, contexto] = await Promise.all([
    db.publicacion.findMany({
      where: {
        creadoEn: { gte: desde },
        ...(sectorFiltro ? { sectorId: sectorFiltro.id } : {}),
      },
      orderBy: { creadoEn: "desc" },
      take: VENTANA.maximo,
      select: {
        id: true,
        tipo: true,
        contenido: true,
        imagenUrl: true,
        imagenTextoAlternativo: true,
        creadoEn: true,
        autorId: true,
        sector: { select: { codigo: true, nombre: true } },
        autor: {
          select: {
            id: true,
            name: true,
            image: true,
            tipoCuenta: true,
            perfilProfesional: { select: { id: true, foto: true } },
            empresa: { select: { id: true, logo: true, verificada: true } },
          },
        },
        meGustas: { select: { usuarioId: true } },
        _count: { select: { meGustas: true, comentarios: true } },
        comentarios: {
          orderBy: { creadoEn: "desc" },
          take: 2,
          select: { id: true, contenido: true, usuario: { select: { name: true } } },
        },
        curso: { select: { titulo: true, modalidad: true } },
        certificacion: { select: { nombre: true, emisor: true } },
        busqueda: {
          select: {
            id: true,
            titulo: true,
            estado: true,
            modalidad: true,
            habilidadesRequeridas: { select: { habilidad: { select: { id: true, nombre: true } } } },
            postulaciones: { select: { perfilProfesionalId: true, estado: true } },
          },
        },
      },
    }),
    obtenerContextoVisitante(opciones.visitante),
  ]);

  const visitanteUserId = opciones.visitante.tipo === "usuario" ? opciones.visitante.usuario.id : null;

  const puntuadas = filas.map((fila) => {
    const edadDias = edadEnDias(fila.creadoEn, ahora);
    const mismoSector = contexto.sectorCodigo != null && contexto.sectorCodigo === fila.sector.codigo;
    const autorRelacionado = contexto.usuariosRelacionados.has(fila.autorId);

    let encaje: Encaje | null = null;
    let habilidadesSenal = 0;
    if (fila.tipo === "BUSQUEDA_PUBLICADA" && fila.busqueda && contexto.perfilProfesionalId) {
      const exigidas = fila.busqueda.habilidadesRequeridas.map((h) => h.habilidad);
      encaje = calcularEncaje(exigidas, contexto.habilidadesPropias);
      habilidadesSenal = (encaje.porcentaje ?? 0) / 100;
    }

    const puntuacion = puntuar({ edadDias, mismoSector, autorRelacionado, habilidades: habilidadesSenal });

    return { fila, total: puntuacion.total, encaje };
  });

  puntuadas.sort((a, b) => b.total - a.total);

  const total = puntuadas.length;
  const totalPaginas = Math.max(1, Math.ceil(total / VENTANA.porPagina));
  const pagina = Math.min(Math.max(1, opciones.pagina), totalPaginas);
  const inicio = (pagina - 1) * VENTANA.porPagina;
  const pagina_ = puntuadas.slice(inicio, inicio + VENTANA.porPagina);

  const publicaciones: PublicacionFeed[] = pagina_.map(({ fila, encaje }) => {
    const esEmpresa = fila.autor.tipoCuenta === "EMPRESA";
    const foto = esEmpresa ? fila.autor.empresa?.logo ?? fila.autor.image : fila.autor.perfilProfesional?.foto ?? fila.autor.image;
    const rutaPerfil = esEmpresa
      ? fila.autor.empresa
        ? `/empresa/${fila.autor.empresa.id}`
        : null
      : fila.autor.perfilProfesional
        ? `/perfil/${fila.autor.perfilProfesional.id}`
        : null;

    return {
      id: fila.id,
      tipo: fila.tipo,
      contenido: fila.contenido,
      imagenUrl: fila.imagenUrl,
      imagenTextoAlternativo: fila.imagenTextoAlternativo,
      creadoEn: fila.creadoEn,
      autor: {
        id: fila.autor.id,
        nombre: fila.autor.name,
        foto: foto ?? null,
        tipoCuenta: fila.autor.tipoCuenta === "EMPRESA" ? "EMPRESA" : "PROFESIONAL",
        verificada: fila.autor.empresa?.verificada ?? false,
        rutaPerfil,
      },
      sector: fila.sector,
      totalMeGusta: fila._count.meGustas,
      meGustaDelVisitante: visitanteUserId != null && fila.meGustas.some((m) => m.usuarioId === visitanteUserId),
      totalComentarios: fila._count.comentarios,
      comentarios: fila.comentarios.map((c) => ({ id: c.id, autorNombre: c.usuario.name, contenido: c.contenido })),
      curso: fila.curso,
      certificacion: fila.certificacion,
      busqueda: fila.busqueda
        ? {
            id: fila.busqueda.id,
            titulo: fila.busqueda.titulo,
            estado: fila.busqueda.estado,
            modalidad: fila.busqueda.modalidad,
            habilidades: fila.busqueda.habilidadesRequeridas.map((h) => h.habilidad),
            encaje,
            miPostulacion:
              contexto.perfilProfesionalId == null
                ? null
                : fila.busqueda.postulaciones.find(
                    (p) => p.perfilProfesionalId === contexto.perfilProfesionalId,
                  ) ?? null,
          }
        : null,
    };
  });

  return { publicaciones, pagina, totalPaginas, total };
}
