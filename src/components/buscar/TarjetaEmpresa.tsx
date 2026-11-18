import Link from "next/link";

import { Avatar } from "@/components/ui/Avatar";
import { BotonEnlace } from "@/components/ui/Boton";
import { DistintivoVerificado } from "@/components/ui/DistintivoVerificado";
import { EtiquetaSector } from "@/components/ui/EtiquetaSector";
import { Tarjeta } from "@/components/ui/Tarjeta";
import type { EmpresaEncontrada } from "@/server/queries/buscar-empresas";

// Un resultado de la pestaña "Empresas". Lo que decide si merece la pena
// mirarla es si tiene búsquedas abiertas, así que eso va delante y con
// enlace directo a su perfil, donde están esas búsquedas.
export function TarjetaEmpresa({ empresa }: { empresa: EmpresaEncontrada }) {
  const ruta = `/empresa/${empresa.id}`;

  return (
    <Tarjeta className="space-y-3">
      <div className="flex items-start gap-3">
        <Avatar nombre={empresa.nombre} foto={empresa.foto} sector={empresa.sectores[0]?.codigo} tipo="empresa" />
        <div className="min-w-0 flex-1">
          <h3 className="flex items-center gap-1.5 font-display text-lg font-semibold text-slate-900">
            <Link href={ruta} className="hover:underline">
              {empresa.nombre}
            </Link>
            {empresa.verificada ? <DistintivoVerificado /> : null}
          </h3>
          <div className="flex flex-wrap items-center gap-2 pt-1.5">
            {empresa.sectores.map((sector) => (
              <EtiquetaSector key={sector.codigo} codigo={sector.codigo} nombre={sector.nombre} />
            ))}
          </div>
        </div>
      </div>

      {empresa.descripcion ? (
        <p className="line-clamp-3 text-sm text-slate-600">{empresa.descripcion}</p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        {empresa.busquedasAbiertas > 0 ? (
          <p className="text-sm font-medium text-brand-700">
            {empresa.busquedasAbiertas === 1
              ? "1 búsqueda abierta"
              : `${empresa.busquedasAbiertas} búsquedas abiertas`}
          </p>
        ) : (
          <p className="text-sm text-slate-600">Sin búsquedas abiertas ahora mismo</p>
        )}
        <BotonEnlace href={ruta} variante="secundario">
          Ver empresa
        </BotonEnlace>
      </div>
    </Tarjeta>
  );
}
