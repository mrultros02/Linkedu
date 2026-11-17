import Link from "next/link";
import { Suspense } from "react";

import { BuscadorGlobal } from "@/components/layout/BuscadorGlobal";
import { Avatar } from "@/components/ui/Avatar";
import { IconoSalir } from "@/components/ui/Iconos";
import { BotonEnlace } from "@/components/ui/Boton";
import { cerrarSesion } from "@/server/actions/cuentas";
import type { Visitante } from "@/server/auth/session";

type Props = {
  visitante: Visitante;
  /** Sector propio, para teñir el avatar. */
  sectorPropio?: string | null;
};

export function BarraSuperior({ visitante, sectorPropio }: Props) {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
      {/* En móvil el buscador baja a una segunda fila: cinco elementos en una
          sola no caben en 390px y el campo de búsqueda quedaba inservible. */}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5 sm:flex-nowrap sm:gap-4 sm:px-6">
        <Link href="/" className="mr-auto font-display text-lg font-bold text-brand-700 sm:mr-0">
          FormaLink
        </Link>

        <Suspense fallback={<div className="order-last w-full sm:order-none sm:w-auto sm:flex-1" />}>
          <div className="order-last w-full sm:order-none sm:w-auto sm:flex-1">
            <BuscadorGlobal />
          </div>
        </Suspense>

        {visitante.tipo === "usuario" ? (
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-slate-600 sm:inline">
              {visitante.usuario.name}
            </span>
            <Avatar
              nombre={visitante.usuario.name}
              foto={visitante.usuario.image}
              sector={sectorPropio}
              tamano="sm"
            />
            <form action={cerrarSesion}>
              <button
                type="submit"
                aria-label="Cerrar sesión"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-2 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              >
                <span className="hidden sm:inline">Cerrar sesión</span>
                <IconoSalir className="size-5 sm:hidden" />
              </button>
            </form>
          </div>
        ) : (
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden text-xs text-slate-500 sm:inline">Estás como invitado</span>
            <BotonEnlace href="/registro" className="px-3 py-1.5">
              Crear cuenta
            </BotonEnlace>
          </div>
        )}
      </div>
    </header>
  );
}
