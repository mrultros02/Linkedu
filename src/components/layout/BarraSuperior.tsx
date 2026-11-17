import Link from "next/link";
import { Suspense } from "react";

import { BuscadorGlobal } from "@/components/layout/BuscadorGlobal";
import { Avatar } from "@/components/ui/Avatar";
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
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 sm:gap-4 sm:px-6">
        <Link href="/" className="font-display text-lg font-bold text-brand-700">
          FormaLink
        </Link>

        <Suspense fallback={<div className="flex-1" />}>
          <BuscadorGlobal />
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
                className="rounded-lg px-2 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              >
                Cerrar sesión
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
