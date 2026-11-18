import Link from "next/link";

import { AccionConCuenta } from "@/components/AccionConCuenta";
import { BotonEscribir } from "@/components/mensajes/BotonEscribir";
import { Avatar } from "@/components/ui/Avatar";
import { Boton, BotonEnlace } from "@/components/ui/Boton";
import { DistintivoVerificado } from "@/components/ui/DistintivoVerificado";
import { EtiquetaSector } from "@/components/ui/EtiquetaSector";
import { BarraEncaje } from "@/components/ui/IndicadorEncaje";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { estiloSector } from "@/lib/sectores";
import { porcentajeDestacado } from "@/lib/encaje";
import { nombreModalidad } from "@/lib/modalidades";
import type { Visitante } from "@/server/auth/session";
import { seguirEmpresa } from "@/server/actions/relaciones";
import type { EstadoContacto } from "@/server/mensajeria/contacto";
import type { VistaEmpresa } from "@/server/queries/perfil";

/**
 * Un estado ("Ya sigues a esta empresa") ocupa la misma caja que un botón:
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

function AccionSeguir({ vista, visitante }: { vista: VistaEmpresa; visitante: Visitante }) {
  if (vista.propia) return null;

  if (visitante.tipo !== "usuario") {
    return (
      <AccionConCuenta visitante={visitante} motivo="seguir" variante="boton" etiquetaInvitado="Crear cuenta para seguir">
        <span />
      </AccionConCuenta>
    );
  }

  if (visitante.usuario.tipoCuenta !== "PROFESIONAL") {
    // Solo las cuentas de profesional siguen empresas (docs/producto.md).
    return null;
  }

  if (vista.siguiendo) {
    return <EstadoDeRelacion>Ya sigues a esta empresa</EstadoDeRelacion>;
  }

  return (
    <form action={seguirEmpresa}>
      <input type="hidden" name="empresaId" value={vista.empresa.id} />
      <Boton type="submit">Seguir</Boton>
    </form>
  );
}

export function EmpresaPantalla({
  vista,
  visitante,
  contacto,
}: {
  vista: VistaEmpresa;
  visitante: Visitante;
  /** Si quien mira puede escribirle, y si no, por qué no. */
  contacto: EstadoContacto;
}) {
  const { empresa } = vista;
  const sectorPrincipal = empresa.sectores[0]?.codigo ?? null;

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 pb-24 sm:px-6 lg:pb-6">
      <Tarjeta className="space-y-4">
        <div
          className={`-m-4 mb-0 h-2 rounded-t-2xl sm:-m-6 sm:mb-0 ${estiloSector(sectorPrincipal).franja}`}
          aria-hidden
        />

        {/* Mismo respiro que en el perfil de profesional: la franja de color
            llega a sangre y el nombre no puede quedar pegado a ella. */}
        <div className="flex flex-wrap items-start gap-4 pt-2">
          <Avatar nombre={empresa.nombre} foto={empresa.foto} sector={sectorPrincipal} tamano="lg" tipo="empresa" />

          <div className="min-w-0 flex-1 space-y-1.5">
            <h1 className="flex items-center gap-2 font-display text-2xl font-bold tracking-tight text-slate-900">
              {empresa.nombre}
              {empresa.verificada ? <DistintivoVerificado /> : null}
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              {empresa.sectores.map((sector) => (
                <EtiquetaSector key={sector.codigo} codigo={sector.codigo} nombre={sector.nombre} />
              ))}
            </div>
            <p className="text-sm">
              <a href={empresa.web} target="_blank" rel="noreferrer" className="font-medium text-brand-700 hover:underline">
                {empresa.web}
              </a>
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-2">
            {vista.propia ? (
              <BotonEnlace href="/editar-perfil" variante="secundario">
                Editar perfil
              </BotonEnlace>
            ) : null}
            <AccionSeguir vista={vista} visitante={visitante} />
            {vista.propia ? null : (
              <BotonEscribir
                visitante={visitante}
                destinatarioUserId={empresa.userId}
                estado={contacto}
              />
            )}
          </div>
        </div>

        {empresa.descripcion ? <p className="whitespace-pre-wrap text-slate-700">{empresa.descripcion}</p> : null}
      </Tarjeta>

      {/* Esta sección se pinta siempre, aunque esté vacía: que una empresa no
          tenga búsquedas abiertas es justo lo que se viene a mirar aquí, y
          esconder la sección obligaba a deducirlo de su ausencia. Mismo texto
          que su tarjeta en los resultados de búsqueda (`TarjetaEmpresa`). */}
      <Tarjeta className="mt-4 space-y-3">
        <h2 className="font-display text-base font-semibold text-slate-900">Búsquedas abiertas</h2>
        {empresa.busquedasAbiertas.length === 0 ? (
          <p className="text-sm text-slate-600">Sin búsquedas abiertas ahora mismo</p>
        ) : (
          <ul className="space-y-3">
            {empresa.busquedasAbiertas.map((busqueda) => (
              // Toda la ficha es un enlace a la búsqueda completa, donde está
              // el botón de postularse (y, si la búsqueda es tuya, sus
              // postulaciones). Antes solo había un enlace para la empresa
              // dueña y el resto se quedaba sin salida.
              <li key={busqueda.id}>
                <Link
                  href={`/busquedas/${busqueda.id}`}
                  className={`block rounded-xl border border-l-4 border-slate-200 border-l-brand-600 p-3 transition-shadow duration-200 hover:shadow-card-hover ${
                    porcentajeDestacado(busqueda.encajePorcentaje) ? "bg-brand-50" : "bg-white"
                  }`}
                >
                  <p className="font-display font-semibold text-slate-900">{busqueda.titulo}</p>
                  {busqueda.modalidad ? (
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-600">
                      {nombreModalidad(busqueda.modalidad)}
                    </p>
                  ) : null}
                  <p className="text-sm text-slate-600">{busqueda.descripcion}</p>
                  {busqueda.habilidades.length > 0 ? (
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {busqueda.habilidades.map((h) => (
                        <li
                          key={h.id}
                          className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-mono text-slate-700"
                        >
                          {h.nombre}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {busqueda.encajePorcentaje !== null ? (
                    <div className="mt-2">
                      <BarraEncaje porcentaje={busqueda.encajePorcentaje} tamano="fino" />
                    </div>
                  ) : null}
                  <p className="pt-2 text-sm font-medium text-brand-700">
                    {vista.propia ? "Ver postulaciones →" : "Ver la búsqueda →"}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Tarjeta>

      {empresa.cursos.length > 0 ? (
        <Tarjeta className="mt-4 space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900">Catálogo de cursos</h2>
          <ul className="space-y-2">
            {empresa.cursos.map((curso) => (
              <li key={curso.id} className="rounded-xl bg-slate-100 p-3">
                <p className="font-medium text-slate-900">{curso.titulo}</p>
                <p className="text-sm text-slate-600">{nombreModalidad(curso.modalidad)}</p>
                {curso.descripcion ? <p className="mt-1 text-sm text-slate-600">{curso.descripcion}</p> : null}
              </li>
            ))}
          </ul>
        </Tarjeta>
      ) : null}

      {empresa.alianzas.length > 0 ? (
        <Tarjeta className="mt-4 space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900">Alianzas</h2>
          <ul className="flex flex-wrap gap-3">
            {empresa.alianzas.map((alianza) => (
              <li key={alianza.id}>
                <Link
                  href={`/empresa/${alianza.empresaId}`}
                  className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
                >
                  <Avatar nombre={alianza.nombre} foto={alianza.foto} tamano="sm" tipo="empresa" />
                  {alianza.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </Tarjeta>
      ) : null}
    </main>
  );
}
