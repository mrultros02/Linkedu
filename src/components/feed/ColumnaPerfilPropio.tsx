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
          {resumen.visitas !== null ? (
            <div className="flex justify-between">
              <dt className="text-slate-600">Visitas a tu perfil</dt>
              <dd className="font-medium text-slate-900">
                <Link href="/visitas" className="text-brand-700 hover:underline">
                  {resumen.visitas}
                  <span className="sr-only"> — ver quién ha visto tu perfil</span>
                </Link>
              </dd>
            </div>
          ) : null}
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
      {resumen.visitas !== null ? (
        <p className="border-t border-slate-100 pt-3 text-sm">
          <span className="text-slate-600">Visitas a tu perfil: </span>
          <Link href="/visitas" className="font-medium text-brand-700 hover:underline">
            {resumen.visitas}
            <span className="sr-only"> — ver quién ha visto tu perfil</span>
          </Link>
        </p>
      ) : null}
      <VerMiPerfil ruta={rutaPerfilPropio} />
      <BotonEnlace href="/busquedas" variante="secundario" className="w-full">
        Mis búsquedas
      </BotonEnlace>
    </Tarjeta>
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
