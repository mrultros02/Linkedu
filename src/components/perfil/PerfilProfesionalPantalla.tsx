import { AccionConCuenta } from "@/components/AccionConCuenta";
import { BotonEscribir } from "@/components/mensajes/BotonEscribir";
import { Avatar } from "@/components/ui/Avatar";
import { Boton, BotonEnlace } from "@/components/ui/Boton";
import { EtiquetaHabilidad } from "@/components/ui/EtiquetaHabilidad";
import { EtiquetaSector } from "@/components/ui/EtiquetaSector";
import { IconoAviso, IconoCheck } from "@/components/ui/Iconos";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { estiloSector } from "@/lib/sectores";
import { nombreModalidad } from "@/lib/modalidades";
import type { Visitante } from "@/server/auth/session";
import { enviarSolicitudConexion } from "@/server/actions/relaciones";
import type { EstadoContacto } from "@/server/mensajeria/contacto";
import type { CursoProfesionalDetalle, VistaPerfilProfesional } from "@/server/queries/perfil";

function formatearFecha(fecha: Date): string {
  return new Intl.DateTimeFormat("es-ES", { year: "numeric", month: "long" }).format(fecha);
}

/**
 * Un estado ("Ya tienes conexión…") ocupa la misma caja que un botón:
 * mismo alto mínimo y mismo padding lateral. Si no, el texto se pega al
 * borde de arriba de la tarjeta y queda desalineado con el botón que tiene
 * debajo, aunque los dos estén alineados a la derecha.
 */
function EstadoDeRelacion({
  children,
  tono = "exito",
}: {
  children: React.ReactNode;
  tono?: "exito" | "neutro";
}) {
  return (
    <p
      className={`inline-flex min-h-11 items-center px-4 text-sm font-medium ${
        tono === "exito" ? "text-success-700" : "text-slate-600"
      }`}
    >
      {children}
    </p>
  );
}

function AccionConexion({ vista, visitante }: { vista: VistaPerfilProfesional; visitante: Visitante }) {
  if (vista.propio) return null;

  if (visitante.tipo !== "usuario") {
    return (
      <AccionConCuenta visitante={visitante} motivo="conectar" variante="boton" etiquetaInvitado="Crear cuenta para conectar">
        <span />
      </AccionConCuenta>
    );
  }

  if (visitante.usuario.tipoCuenta !== "PROFESIONAL") {
    // Las empresas no envían solicitudes de conexión a profesionales (solo
    // ocurre entre dos cuentas de profesional, docs/producto.md).
    return null;
  }

  if (vista.estadoConexion === "ACEPTADA") {
    return <EstadoDeRelacion>Ya tienes conexión con esta persona</EstadoDeRelacion>;
  }

  if (vista.estadoConexion === "PENDIENTE") {
    return <EstadoDeRelacion tono="neutro">Solicitud de conexión pendiente</EstadoDeRelacion>;
  }

  return (
    <form action={enviarSolicitudConexion}>
      <input type="hidden" name="perfilProfesionalId" value={vista.perfil.id} />
      <Boton type="submit">Conectar</Boton>
    </form>
  );
}

function ListaCursos({ titulo, cursos }: { titulo: string; cursos: CursoProfesionalDetalle[] }) {
  if (cursos.length === 0) return null;

  return (
    <div className="space-y-2">
      <h2 className="font-display text-base font-semibold text-slate-900">{titulo}</h2>
      <ul className="space-y-2">
        {cursos.map((curso) => (
          <li key={curso.id} className="rounded-xl bg-slate-100 p-3">
            <p className="font-medium text-slate-900">{curso.titulo}</p>
            <p className="text-sm text-slate-600">
              {curso.empresaNombre} · {nombreModalidad(curso.modalidad)}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PerfilProfesionalPantalla({
  vista,
  visitante,
  contacto,
}: {
  vista: VistaPerfilProfesional;
  visitante: Visitante;
  /** Si quien mira puede escribirle, y si no, por qué no. */
  contacto: EstadoContacto;
}) {
  const { perfil } = vista;

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 pb-24 sm:px-6 lg:pb-6">
      <Tarjeta className="space-y-4">
        <div
          className={`-m-4 mb-0 h-2 rounded-t-2xl sm:-m-6 sm:mb-0 ${estiloSector(perfil.sector.codigo).franja}`}
          aria-hidden
        />

        {/* pt-2 sobre los 12px de `space-y-3`: la franja de color llega a
            sangre hasta el borde y sin este respiro el nombre queda pegado a
            ella (docs/guia-visual.md). */}
        <div className="flex flex-wrap items-start gap-4 pt-2">
          <Avatar nombre={perfil.nombre} foto={perfil.foto} sector={perfil.sector.codigo} tamano="lg" />

          <div className="min-w-0 flex-1 space-y-1.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">{perfil.nombre}</h1>
            <p className="text-slate-600">{perfil.titular}</p>
            <div className="flex flex-wrap items-center gap-2">
              <EtiquetaSector codigo={perfil.sector.codigo} nombre={perfil.sector.nombre} />
              {perfil.ubicacion ? <span className="text-sm text-slate-500">{perfil.ubicacion}</span> : null}
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-2">
            {vista.propio ? (
              <BotonEnlace href="/editar-perfil" variante="secundario">
                Editar perfil
              </BotonEnlace>
            ) : null}
            <AccionConexion vista={vista} visitante={visitante} />
            {vista.propio ? null : (
              <BotonEscribir
                visitante={visitante}
                destinatarioUserId={perfil.userId}
                estado={contacto}
              />
            )}
          </div>
        </div>

        {perfil.resumen ? <p className="whitespace-pre-wrap text-slate-700">{perfil.resumen}</p> : null}

        <dl className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 text-sm sm:grid-cols-2">
          <div className="flex items-center gap-1.5">
            {perfil.disponibilidad === "DISPONIBLE" ? (
              <IconoCheck className="size-4 text-success-700" />
            ) : (
              <IconoAviso className="size-4 text-warning-700" />
            )}
            <dt className="sr-only">Disponibilidad</dt>
            <dd className="text-slate-700">
              {perfil.disponibilidad === "DISPONIBLE" ? "Disponible para formar" : "No disponible ahora mismo"}
            </dd>
          </div>
          <div>
            <dt className="sr-only">Conexiones</dt>
            <dd className="text-slate-700">
              <span className="font-medium text-slate-900">{perfil.conexionesAceptadas}</span> conexiones
            </dd>
          </div>
        </dl>

        {perfil.correo ? (
          <p className="border-t border-slate-100 pt-3 text-sm">
            <span className="text-slate-600">Correo: </span>
            <span className="font-medium text-slate-900">{perfil.correo}</span>
          </p>
        ) : visitante.tipo === "invitado" ? (
          <div className="border-t border-slate-100 pt-3">
            <AccionConCuenta visitante={visitante} motivo="contacto" etiquetaInvitado="Crea una cuenta para ver el contacto">
              <span />
            </AccionConCuenta>
          </div>
        ) : null}
      </Tarjeta>

      {perfil.habilidades.length > 0 ? (
        <Tarjeta className="mt-4 space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900">Habilidades</h2>
          <ul className="flex flex-wrap gap-2">
            {perfil.habilidades.map((h) => (
              <EtiquetaHabilidad key={h.id} nombre={h.nombre} nivel={h.nivel} />
            ))}
          </ul>
        </Tarjeta>
      ) : null}

      {perfil.certificaciones.length > 0 ? (
        <Tarjeta className="mt-4 space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900">Certificaciones</h2>
          <ul className="space-y-2">
            {perfil.certificaciones.map((c) => (
              <li key={c.id} className="rounded-xl border-l-4 border-brand-600 bg-brand-50 p-3">
                <p className="font-medium text-slate-900">{c.nombre}</p>
                <p className="text-sm text-slate-600">
                  {c.emisor} · {formatearFecha(c.fechaObtencion)}
                </p>
              </li>
            ))}
          </ul>
        </Tarjeta>
      ) : null}

      {perfil.cursosImpartidos.length > 0 || perfil.cursosCreados.length > 0 ? (
        <Tarjeta className="mt-4 space-y-4">
          <ListaCursos titulo="Cursos impartidos" cursos={perfil.cursosImpartidos} />
          <ListaCursos titulo="Cursos creados" cursos={perfil.cursosCreados} />
        </Tarjeta>
      ) : null}
    </main>
  );
}
