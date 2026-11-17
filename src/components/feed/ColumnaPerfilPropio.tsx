import { Avatar } from "@/components/ui/Avatar";
import { BotonEnlace } from "@/components/ui/Boton";
import { DistintivoVerificado } from "@/components/ui/DistintivoVerificado";
import { EtiquetaSector } from "@/components/ui/EtiquetaSector";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { estiloSector } from "@/lib/sectores";
import type { ResumenPerfilPropio } from "@/server/queries/perfil";
import type { Visitante } from "@/server/auth/session";

// Columna izquierda de la portada (docs/producto.md): tarjeta de mi perfil.
// Para el invitado, invita a registrarse explicando qué gana.
export function ColumnaPerfilPropio({
  visitante,
  resumen,
}: {
  visitante: Visitante;
  resumen: ResumenPerfilPropio | null;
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
        <div className="flex items-center gap-3">
          <Avatar nombre={resumen.nombre} foto={resumen.foto} sector={resumen.sectorCodigo} tamano="lg" />
          <div className="min-w-0">
            <p className="font-display font-semibold text-slate-900">{resumen.nombre}</p>
            <p className="text-sm text-slate-600">{resumen.titular}</p>
          </div>
        </div>
        <EtiquetaSector codigo={resumen.sectorCodigo} />
        <dl className="space-y-1 border-t border-slate-100 pt-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-600">Conexiones</dt>
            <dd className="font-medium text-slate-900">{resumen.conexiones}</dd>
          </div>
          {resumen.visitas !== null ? (
            <div className="flex justify-between">
              <dt className="text-slate-600">Visitas a tu perfil</dt>
              <dd className="font-medium text-slate-900">{resumen.visitas}</dd>
            </div>
          ) : null}
        </dl>
      </Tarjeta>
    );
  }

  return (
    <Tarjeta className="space-y-3">
      <div className="flex items-center gap-3">
        <Avatar nombre={resumen.nombre} foto={resumen.foto} sector={resumen.sectores[0]?.codigo} tamano="lg" />
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 font-display font-semibold text-slate-900">
            {resumen.nombre}
            {resumen.verificada ? <DistintivoVerificado /> : null}
          </p>
        </div>
      </div>
      {resumen.descripcion ? <p className="text-sm text-slate-600">{resumen.descripcion}</p> : null}
      <div className="flex flex-wrap gap-1.5">
        {resumen.sectores.map((sector) => (
          <EtiquetaSector key={sector.codigo} codigo={sector.codigo} nombre={sector.nombre} />
        ))}
      </div>
      {resumen.visitas !== null ? (
        <p className="border-t border-slate-100 pt-3 text-sm">
          <span className="text-slate-600">Visitas a tu perfil: </span>
          <span className="font-medium text-slate-900">{resumen.visitas}</span>
        </p>
      ) : null}
    </Tarjeta>
  );
}
