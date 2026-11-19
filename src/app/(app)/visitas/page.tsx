// "Quién ha visto tu perfil" (docs/producto.md). Las visitas ya se registraban
// desde que existe la vista de perfil; esta es la pantalla que las enseña a su
// dueño.
//
// Cualquier profesional ve la lista; a una EMPRESA gratuita se le explica que
// es premium. Quien decide es `listarVisitasAMiPerfil`, no esta pantalla: aquí
// solo se pinta el caso que devuelve.
import Link from "next/link";

import { BarraInferior } from "@/components/layout/BarraInferior";
import { Avatar } from "@/components/ui/Avatar";
import { BotonEnlace } from "@/components/ui/Boton";
import { DistintivoVerificado } from "@/components/ui/DistintivoVerificado";
import { EtiquetaSector } from "@/components/ui/EtiquetaSector";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { fechaRelativa } from "@/lib/fecha-relativa";
import { exigirUsuario } from "@/server/auth/session";
import { listarVisitasAMiPerfil } from "@/server/queries/visitas";
import { obtenerRutaPerfilPropio } from "@/server/queries/perfil";

export const dynamic = "force-dynamic";

export default async function Visitas() {
  const usuario = await exigirUsuario();

  const [resultado, rutaPerfilPropio] = await Promise.all([
    listarVisitasAMiPerfil(usuario),
    obtenerRutaPerfilPropio(usuario),
  ]);

  return (
    <main className="mx-auto max-w-2xl px-4 py-6 pb-24 sm:px-6 lg:pb-6">
      <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">Quién ha visto tu perfil</h1>

      {resultado.tipo === "sin-premium" ? (
        <Tarjeta className="mt-4 space-y-3 border-brand-600/20 bg-brand-50">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Es una función del plan premium
          </h2>
          <p className="text-slate-700">
            Con premium ves quién ha entrado en tu perfil y cuándo. En esta versión el plan se
            asigna en los datos, así que todavía no se puede contratar desde aquí.
          </p>
          {rutaPerfilPropio ? (
            <BotonEnlace href={rutaPerfilPropio} variante="secundario">
              Ver mi perfil
            </BotonEnlace>
          ) : null}
        </Tarjeta>
      ) : resultado.tipo === "sin-perfil" ? (
        <Tarjeta className="mt-4">
          <p className="text-slate-600">
            No encontramos tu perfil. Si acabas de crear la cuenta, vuelve a entrar.
          </p>
        </Tarjeta>
      ) : resultado.visitas.length === 0 ? (
        <Tarjeta className="mt-4">
          <p className="text-slate-600">
            Todavía no ha entrado nadie en tu perfil. Las visitas de quien entra como invitado no
            se registran: no hay nombre que guardar.
          </p>
        </Tarjeta>
      ) : (
        <>
          <p className="mt-1 text-slate-600">
            {resultado.visitas.length === 1
              ? "1 visita, la más reciente primero."
              : `${resultado.visitas.length} visitas, la más reciente primero.`}
          </p>
          <ul className="mt-4 space-y-3">
            {resultado.visitas.map((visita) => (
              <li key={visita.id}>
                <Tarjeta className="flex items-start gap-3">
                  <Avatar
                    nombre={visita.visitante.nombre}
                    foto={visita.visitante.foto}
                    sector={visita.visitante.sectorCodigo}
                    tipo={visita.visitante.tipoCuenta === "EMPRESA" ? "empresa" : "persona"}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 font-display font-semibold text-slate-900">
                      {visita.visitante.rutaPerfil ? (
                        <Link href={visita.visitante.rutaPerfil} className="hover:underline">
                          {visita.visitante.nombre}
                        </Link>
                      ) : (
                        visita.visitante.nombre
                      )}
                      {visita.visitante.verificada ? <DistintivoVerificado /> : null}
                    </p>
                    {visita.visitante.detalle ? (
                      <p className="line-clamp-2 text-sm text-slate-600">{visita.visitante.detalle}</p>
                    ) : null}
                    <div className="flex flex-wrap items-center gap-2 pt-1.5">
                      {visita.visitante.sectorCodigo ? (
                        <EtiquetaSector codigo={visita.visitante.sectorCodigo} />
                      ) : null}
                      <span className="text-xs text-slate-600">
                        {fechaRelativa(visita.creadoEn)}
                      </span>
                    </div>
                  </div>
                </Tarjeta>
              </li>
            ))}
          </ul>
        </>
      )}

      <BarraInferior rutaPerfilPropio={rutaPerfilPropio} />
    </main>
  );
}
