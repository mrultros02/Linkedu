import Link from "next/link";

import { AccionesPublicacion } from "@/components/feed/AccionesPublicacion";
import { AccionConCuenta } from "@/components/AccionConCuenta";
import { Avatar } from "@/components/ui/Avatar";
import { Boton } from "@/components/ui/Boton";
import { DistintivoVerificado } from "@/components/ui/DistintivoVerificado";
import { EtiquetaSector } from "@/components/ui/EtiquetaSector";
import { IconoBusqueda, IconoCurso, IconoLogro } from "@/components/ui/Iconos";
import { IndicadorEncaje } from "@/components/ui/IndicadorEncaje";
import { nombreModalidad } from "@/lib/modalidades";
import { encajeDestacado } from "@/lib/encaje";
import { textoEstadoPostulacion } from "@/lib/estado-postulacion";
import { fechaRelativa } from "@/lib/fecha-relativa";
import type { PublicacionFeed } from "@/server/queries/feed";
import type { Visitante } from "@/server/auth/session";
import { postularse } from "@/server/actions/busquedas";

/**
 * Qué ha pasado con mi postulación a esta búsqueda. Antes solo decía "ya te
 * has postulado": ahora dice si la han visto, aceptado o descartado
 * (docs/producto.md), y enlaza a la pantalla donde están todas.
 */
function EstadoDeMiPostulacion({ estado }: { estado: string }) {
  const texto = textoEstadoPostulacion(estado);

  return (
    <p className="flex flex-wrap items-center gap-2 text-sm">
      <span className="font-medium text-slate-700">Te has postulado.</span>
      {texto ? (
        <span className={`${texto.clases} rounded-full px-2 py-0.5 text-xs font-medium`}>
          {texto.profesional}
        </span>
      ) : null}
      <Link href="/mis-postulaciones" className="font-medium text-brand-700 hover:underline">
        Mis postulaciones
      </Link>
    </p>
  );
}

function EtiquetaTipo({ tipo }: { tipo: PublicacionFeed["tipo"] }) {
  const config = {
    CURSO_NUEVO: { icono: <IconoCurso />, texto: "Curso nuevo" },
    BUSQUEDA_PUBLICADA: { icono: <IconoBusqueda />, texto: "Búsqueda abierta" },
    LOGRO_CERTIFICACION: { icono: <IconoLogro />, texto: "Logro y certificación" },
  } as const;

  if (tipo === "TEXTO_IMAGEN") return null;
  const { icono, texto } = config[tipo];

  return (
    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
      {icono}
      {texto}
    </p>
  );
}

export function TarjetaPublicacion({
  publicacion,
  visitante,
}: {
  publicacion: PublicacionFeed;
  visitante: Visitante;
}) {
  // Dos señales distintas, que no significan lo mismo (docs/guia-visual.md):
  //
  //  - la FRANJA verde a la izquierda dice "esto lo publica una empresa", y la
  //    lleva cualquier publicación suya, sea del tipo que sea;
  //  - el FONDO verde dice "esta búsqueda encaja contigo", y solo aparece si
  //    quien mira es un profesional con sesión y su encaje llega al umbral.
  //
  // Una empresa y un invitado nunca ven el fondo verde: para ellos ese verde
  // no podría significar nada. Y por debajo del umbral la tarjeta es normal,
  // nunca roja ni ámbar: el color marca presencia de encaje, jamás su falta.
  const esBusqueda = publicacion.tipo === "BUSQUEDA_PUBLICADA";
  const laPublicaUnaEmpresa = publicacion.autor.tipoCuenta === "EMPRESA";
  const miraUnProfesional =
    visitante.tipo === "usuario" && visitante.usuario.tipoCuenta === "PROFESIONAL";
  // Una búsqueda cerrada tampoco se tiñe: el verde invita a postularse, y a
  // esta ya no se puede. Encajar al 80 % con algo a lo que no puedes entrar no
  // es una buena noticia que destacar.
  const estaAbierta = publicacion.busqueda?.estado === "ABIERTA";
  const fondoDeEncaje =
    esBusqueda && estaAbierta && miraUnProfesional && encajeDestacado(publicacion.busqueda?.encaje);

  const ESTILO_TARJETA = [
    "border-slate-200",
    laPublicaUnaEmpresa ? "border-l-4 border-l-brand-600" : "",
    fondoDeEncaje ? "bg-brand-50" : "bg-white",
  ].join(" ");
  return (
    <article className={`space-y-3 rounded-2xl border p-4 shadow-card sm:p-5 ${ESTILO_TARJETA}`}>
      <header className="flex items-start gap-3">
        {publicacion.autor.rutaPerfil ? (
          <Link href={publicacion.autor.rutaPerfil} className="shrink-0 rounded-full focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2">
            <Avatar
              nombre={publicacion.autor.nombre}
              foto={publicacion.autor.foto}
              sector={publicacion.sector.codigo}
              tamano="md"
              tipo={publicacion.autor.tipoCuenta === "EMPRESA" ? "empresa" : "persona"}
            />
          </Link>
        ) : (
          <Avatar
            nombre={publicacion.autor.nombre}
            foto={publicacion.autor.foto}
            sector={publicacion.sector.codigo}
            tamano="md"
            tipo={publicacion.autor.tipoCuenta === "EMPRESA" ? "empresa" : "persona"}
          />
        )}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {publicacion.autor.rutaPerfil ? (
              <Link
                href={publicacion.autor.rutaPerfil}
                className="font-display font-semibold text-slate-900 hover:underline focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
              >
                {publicacion.autor.nombre}
              </Link>
            ) : (
              <span className="font-display font-semibold text-slate-900">{publicacion.autor.nombre}</span>
            )}
            {publicacion.autor.verificada ? <DistintivoVerificado /> : null}
            <EtiquetaSector codigo={publicacion.sector.codigo} nombre={publicacion.sector.nombre} />
          </div>
          <p className="text-xs text-slate-500">{fechaRelativa(publicacion.creadoEn)}</p>
        </div>
      </header>

      <EtiquetaTipo tipo={publicacion.tipo} />

      {/* Qué se busca, antes de por qué. El texto de la publicación es la
          presentación que escribe la empresa; el título es el puesto, y era
          lo único que no se leía en el feed: estaba solo en la pantalla de la
          búsqueda. Nivel "título de tarjeta propia" de la jerarquía
          (docs/guia-visual.md, sección 4); la etiqueta es `h2` porque en la
          portada el único encabezado por encima es el `h1` de la página. */}
      {esBusqueda && publicacion.busqueda ? (
        <h2 className="font-display text-lg font-semibold text-slate-900">
          <Link href={`/busquedas/${publicacion.busqueda.id}`} className="hover:underline">
            {publicacion.busqueda.titulo}
          </Link>
        </h2>
      ) : null}

      <p className="whitespace-pre-wrap break-words text-slate-800">{publicacion.contenido}</p>

      {/* Sin descripción escrita a mano no se muestra: una imagen sin describir
          deja fuera a quien usa lector de pantalla. En esta versión las
          imágenes solo pueden venir de los datos iniciales. */}
      {publicacion.imagenUrl && publicacion.imagenTextoAlternativo ? (
        // eslint-disable-next-line @next/next/no-img-element -- URL arbitraria del compositor, no un asset local optimizable.
        <img
          src={publicacion.imagenUrl}
          alt={publicacion.imagenTextoAlternativo}
          className="max-h-96 w-full rounded-xl border border-slate-200 object-cover"
        />
      ) : null}

      {publicacion.tipo === "CURSO_NUEVO" && publicacion.curso ? (
        <div className="rounded-xl bg-slate-100 p-3">
          <p className="font-display font-semibold text-slate-900">{publicacion.curso.titulo}</p>
          <p className="text-sm text-slate-600">{nombreModalidad(publicacion.curso.modalidad)}</p>
        </div>
      ) : null}

      {publicacion.tipo === "LOGRO_CERTIFICACION" && publicacion.certificacion ? (
        <div className="rounded-xl border-l-4 border-brand-600 bg-brand-50 p-3">
          <p className="font-display font-semibold text-slate-900">{publicacion.certificacion.nombre}</p>
          <p className="text-sm text-slate-600">Emitido por {publicacion.certificacion.emisor}</p>
        </div>
      ) : null}

      {publicacion.tipo === "BUSQUEDA_PUBLICADA" && publicacion.busqueda ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {publicacion.busqueda.modalidad ? (
              <span className="text-xs font-medium uppercase tracking-wide text-slate-600">
                {nombreModalidad(publicacion.busqueda.modalidad)}
              </span>
            ) : null}
            {publicacion.busqueda.estado !== "ABIERTA" ? (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                Cerrada
              </span>
            ) : null}
          </div>

          {publicacion.busqueda.habilidades.length > 0 ? (
            <ul className="flex flex-wrap gap-1.5">
              {publicacion.busqueda.habilidades.map((h) => (
                <li
                  key={h.id}
                  className={`rounded-full border bg-white px-2.5 py-1 text-xs font-mono text-slate-700 ${
                    fondoDeEncaje ? "border-brand-600/20" : "border-slate-200"
                  }`}
                >
                  {h.nombre}
                </li>
              ))}
            </ul>
          ) : null}

          {publicacion.busqueda.encaje ? (
            <IndicadorEncaje
              encaje={publicacion.busqueda.encaje}
              variante="expandido"
              sobreFondoDeMarca={fondoDeEncaje}
            />
          ) : null}

          {publicacion.busqueda.estado !== "ABIERTA" ? (
            <p className="text-sm text-slate-500">Esta búsqueda ya está cerrada.</p>
          ) : visitante.tipo === "usuario" && visitante.usuario.tipoCuenta === "EMPRESA" ? (
            // Una empresa no se postula. Si la búsqueda es suya, se le ofrece
            // lo que sí hace aquí: ver quién se ha postulado.
            visitante.usuario.id === publicacion.autor.id ? (
              <Link
                href={`/busquedas/${publicacion.busqueda.id}`}
                className="inline-flex min-h-11 items-center text-sm font-medium text-brand-700 hover:underline"
              >
                Ver postulaciones →
              </Link>
            ) : null
          ) : publicacion.busqueda.miPostulacion ? (
            <EstadoDeMiPostulacion estado={publicacion.busqueda.miPostulacion.estado} />
          ) : visitante.tipo === "usuario" ? (
            <form action={postularse}>
              <input type="hidden" name="busquedaId" value={publicacion.busqueda.id} />
              <Boton type="submit">Postularme</Boton>
            </form>
          ) : (
            <AccionConCuenta
              visitante={visitante}
              motivo="postularse"
              variante="boton"
              etiquetaInvitado="Crear cuenta para postularme"
            >
              <span />
            </AccionConCuenta>
          )}
        </div>
      ) : null}

      <AccionesPublicacion publicacion={publicacion} visitante={visitante} />
    </article>
  );
}
