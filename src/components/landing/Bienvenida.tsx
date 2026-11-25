import Link from "next/link";

import { Capturas } from "@/components/landing/Capturas";
import { ComoFunciona } from "@/components/landing/ComoFunciona";
import { Diferenciadores } from "@/components/landing/Diferenciadores";
import { Precios } from "@/components/landing/Precios";
import { BotonEnlace } from "@/components/ui/Boton";
import { entrarComoInvitado } from "@/server/actions/cuentas";

// Pantalla de bienvenida para quien llega sin sesión (docs/landing.md).
// Pensada para ir creciendo: cada bloque de la propuesta aprobada vive en su
// propia <section> dentro de un único <main>, y cada bloque grande tiene su
// propio componente en `src/components/landing/` para que este archivo no se
// vuelva ilegible. Este commit trae los bloques 1 (cabecera), 2 (mensaje
// principal), 3 (cómo funciona), 4 (diferenciadores), 5 (capturas, sin
// imágenes todavía), 6 (precios) y 7 (pie). La cabecera y el pie son
// navegación, no contenido de la página, así que viven fuera de <main> como
// <header>/<footer> (docs/guia-visual.md, sección 7: excepción aprobada,
// decisión 15 — sin `BarraSuperior` ni `BarraInferior` en esta pantalla).
export function Bienvenida() {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
          <Link href="/" className="font-display text-lg font-bold text-brand-700">
            FormaLink
          </Link>

          {/* flex-wrap: si "Entrar como invitado" no cabe en la fila junto a
              "Entrar" y "Crear cuenta", baja de línea él solo. */}
          <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
            <Link href="/entrar" className="text-sm font-medium text-slate-600 hover:text-slate-900">
              Entrar
            </Link>
            <BotonEnlace href="/registro">
              Crear cuenta
            </BotonEnlace>
            <form action={entrarComoInvitado}>
              <button
                type="submit"
                className="text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                Entrar como invitado
              </button>
            </form>
          </div>
        </div>
      </header>

      <main>
        {/* Bloque 2 — Mensaje principal */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Encuentra al formador exacto de tu sector
            </h1>
            <p className="mt-2 text-sm font-medium text-slate-600">
              El sector exacto, no un mar de perfiles
            </p>
            <p className="mt-4 max-w-2xl text-base text-slate-600">
              FormaLink une a las empresas de formación con los formadores y creadores de contenido
              de su propia especialidad. Nada de currículums genéricos: cada perfil muestra cuánto
              encaja con lo que necesitas.
            </p>
          </div>

          {/* Dos accesos, mismo componente y color: ningún público pesa más
              que el otro (docs/guia-visual.md, decisión 15). Sin iconos: los
              únicos que existen ya significan "conectar" y "seguir". */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:gap-4">
            <div className="flex flex-col gap-2 sm:flex-1">
              <BotonEnlace href="/registro?tipo=empresa" className="w-full sm:w-auto">
                Soy una empresa de formación
              </BotonEnlace>
              <p className="text-sm text-slate-600">
                Encuentra formadores de tu sector y mira su encaje antes de escribirles.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-1">
              <BotonEnlace href="/registro?tipo=profesional" className="w-full sm:w-auto">
                Soy formador/a o creador/a de contenido
              </BotonEnlace>
              <p className="text-sm text-slate-600">
                Descubre las búsquedas abiertas de tu sector y postúlate.
              </p>
            </div>
          </div>
        </section>

        <ComoFunciona />
        <Diferenciadores />
        {/* Las imágenes llegan en el commit siguiente: hasta entonces se le
            pasa la lista vacía a propósito, así que el bloque no pinta nada
            (ver `Capturas.tsx`) en vez de quedarse a medias. */}
        <Capturas capturas={[]} />
        <Precios />
      </main>

      {/* Bloque 7 — Pie, sin línea de marca (decisión 14): solo el logotipo
          y los cuatro enlaces, los cuatro a la misma página-aviso. */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/" className="font-display text-lg font-bold text-brand-700">
              FormaLink
            </Link>

            <nav aria-label="Legal" className="flex flex-wrap gap-x-6 gap-y-1">
              <Link
                href="/legal/pendiente?seccion=contacto"
                className="inline-flex min-h-11 items-center text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                Contacto
              </Link>
              <Link
                href="/legal/pendiente?seccion=privacidad"
                className="inline-flex min-h-11 items-center text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                Privacidad
              </Link>
              <Link
                href="/legal/pendiente?seccion=terminos"
                className="inline-flex min-h-11 items-center text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                Términos de uso
              </Link>
              <Link
                href="/legal/pendiente?seccion=cookies"
                className="inline-flex min-h-11 items-center text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                Cookies
              </Link>
            </nav>
          </div>
        </div>
      </footer>
    </>
  );
}
