import Link from "next/link";

import { Avatar } from "@/components/ui/Avatar";
import { BotonEnlace } from "@/components/ui/Boton";
import { DistintivoVerificado } from "@/components/ui/DistintivoVerificado";
import { EtiquetaSector } from "@/components/ui/EtiquetaSector";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { estiloSector } from "@/lib/sectores";
import type { ResumenPerfilPropio } from "@/server/queries/perfil";
import type { Visitante } from "@/server/auth/session";

// Parte alta de la columna derecha de la portada (docs/producto.md): tarjeta
// de mi perfil. La foto y el nombre llevan a mi perfil público, y debajo hay
// un botón explícito "Ver mi perfil": lo primero lo descubre quien lo intuye,
// lo segundo lo ve todo el mundo.
// Para el invitado, invita a registrarse explicando qué gana.
export function ColumnaPerfilPropio({
  visitante,
  resumen,
  rutaPerfilPropio = null,
}: {
  visitante: Visitante;
  resumen: ResumenPerfilPropio | null;
  /** Null solo si la cuenta todavía no tiene fila de perfil o de empresa. */
  rutaPerfilPropio?: string | null;
}) {
  if (visitante.tipo !== "usuario" || !resumen) {
    return (
      <Tarjeta className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-slate-900">Crea tu cuenta en FormaLink</h2>
        <p className="text-sm text-slate-600">
          Publica tus logros, conecta con formadores de tu sector y descubre búsquedas de empresas de
          formación en las que encajas, con tu porcentaje de encaje.
        </p>
        <BotonEnlace href="/registro" className="w-full">
          Crear cuenta
        </BotonEnlace>
      </Tarjeta>
    );
  }

  if (resumen.tipo === "PROFESIONAL") {
    return (
      <Tarjeta className="space-y-3">
        <div
          className={`-m-4 mb-0 h-2 rounded-t-2xl sm:-m-6 sm:mb-0 ${estiloSector(resumen.sectorCodigo).franja}`}
          aria-hidden
        />
        {/* Respiro bajo la franja de sector, que llega a sangre. */}
        <Cabecera ruta={rutaPerfilPropio} className="pt-2">
          <Avatar nombre={resumen.nombre} foto={resumen.foto} sector={resumen.sectorCodigo} tamano="lg" />
          <div className="min-w-0">
            <p className="font-display font-semibold text-slate-900 group-hover:underline">
              {resumen.nombre}
            </p>
            <p className="text-sm text-slate-600">{resumen.titular}</p>
          </div>
        </Cabecera>
        <EtiquetaSector codigo={resumen.sectorCodigo} />
        <dl className="space-y-1 border-t border-slate-100 pt-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-600">Conexiones</dt>
            <dd className="font-medium text-slate-900">{resumen.conexiones}</dd>
          </div>
          <FilaResumen
            etiqueta="Visitas a tu perfil"
            valor={resumen.visitas}
            ruta="/visitas"
            descripcionEnlace="ver quién ha visto tu perfil"
          />
        </dl>
        <VerMiPerfil ruta={rutaPerfilPropio} />
        <BotonEnlace href="/mis-postulaciones" variante="secundario" className="w-full">
          Mis postulaciones
        </BotonEnlace>
      </Tarjeta>
    );
  }

  return (
    <Tarjeta className="space-y-3">
      <Cabecera ruta={rutaPerfilPropio}>
        <Avatar nombre={resumen.nombre} foto={resumen.foto} sector={resumen.sectores[0]?.codigo} tamano="lg" tipo="empresa" />
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 font-display font-semibold text-slate-900 group-hover:underline">
            {resumen.nombre}
            {resumen.verificada ? <DistintivoVerificado /> : null}
          </p>
        </div>
      </Cabecera>
      {resumen.descripcion ? <p className="text-sm text-slate-600">{resumen.descripcion}</p> : null}
      <div className="flex flex-wrap gap-1.5">
        {resumen.sectores.map((sector) => (
          <EtiquetaSector key={sector.codigo} codigo={sector.codigo} nombre={sector.nombre} />
        ))}
      </div>
      {/* Resumen de la empresa: lo que ha pasado en su perfil y lo que tiene
          esperando respuesta, cada cosa con su pantalla a un toque. */}
      <dl className="space-y-1 border-t border-slate-100 pt-3 text-sm">
        <FilaResumen
          etiqueta="Visitas a tu perfil"
          valor={resumen.visitas}
          ruta="/visitas"
          descripcionEnlace="ver quién ha visto tu perfil"
        />
        <FilaResumen
          etiqueta="Postulaciones recibidas"
          valor={resumen.postulacionesPendientes}
          ruta="/busquedas"
          descripcionEnlace="ver las postulaciones de tus búsquedas"
          destacar={resumen.postulacionesPendientes > 0}
        />
      </dl>
      <VerMiPerfil ruta={rutaPerfilPropio} />
      <BotonEnlace href="/busquedas/nueva" className="w-full">
        Publicar una búsqueda
      </BotonEnlace>
      <BotonEnlace href="/busquedas" variante="secundario" className="w-full">
        Mis búsquedas
      </BotonEnlace>
    </Tarjeta>
  );
}

/**
 * Una fila del resumen de la tarjeta: etiqueta a la izquierda, número a la
 * derecha, y toda la fila es el enlace. `min-h-11` porque es un objetivo
 * táctil de pleno derecho (docs/guia-visual.md), aunque parezca una línea de
 * texto. Con `destacar`, el número sale en pastilla de marca: es el mismo
 * aviso de "hay algo esperándote" que el de mensajes sin leer.
 */
function FilaResumen({
  etiqueta,
  valor,
  ruta,
  descripcionEnlace,
  destacar = false,
}: {
  etiqueta: string;
  valor: number;
  ruta: string;
  /** Lo que se añade al enlace para quien usa lector de pantalla. */
  descripcionEnlace: string;
  destacar?: boolean;
}) {
  return (
    <div>
      <Link
        href={ruta}
        className="flex min-h-11 items-center justify-between gap-2 rounded-lg hover:underline"
      >
        <dt className="text-slate-600">{etiqueta}</dt>
        <dd className={destacar ? "" : "font-medium text-slate-900"}>
          {destacar ? (
            <span className="rounded-full bg-brand-700 px-2 py-0.5 text-xs font-semibold text-white">
              {valor}
            </span>
          ) : (
            valor
          )}
          <span className="sr-only"> — {descripcionEnlace}</span>
        </dd>
      </Link>
    </div>
  );
}

/** Foto y nombre llevan al perfil público propio; sin ruta, no son enlace. */
function Cabecera({
  ruta,
  className = "",
  children,
}: {
  ruta: string | null;
  className?: string;
  children: React.ReactNode;
}) {
  if (!ruta) return <div className={`flex items-center gap-3 ${className}`}>{children}</div>;

  return (
    <Link
      href={ruta}
      className={`group flex items-center gap-3 rounded-lg focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 ${className}`}
    >
      {children}
    </Link>
  );
}

function VerMiPerfil({ ruta }: { ruta: string | null }) {
  if (!ruta) return null;

  return (
    <div className="space-y-2">
      <BotonEnlace href={ruta} variante="secundario" className="w-full">
        Ver mi perfil
      </BotonEnlace>
      <BotonEnlace href="/editar-perfil" variante="secundario" className="w-full">
        Editar perfil
      </BotonEnlace>
    </div>
  );
}
