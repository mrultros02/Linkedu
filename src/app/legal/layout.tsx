import Link from "next/link";

// Layout de las pantallas legales (hoy solo `/legal/pendiente`). Vive como
// segmento real `legal/`, no como grupo de `(app)`: el layout de `(app)`
// redirige a quien no tiene sesión a `/entrar`, y esta pantalla la tiene que
// poder ver cualquiera, con sesión, como invitado o sin nada (es la
// página-aviso a la que apuntan los cuatro enlaces del pie de la bienvenida).
// Por eso no hace ninguna comprobación de sesión ni usa `ArmazonApp`: el
// contenido es el mismo para los tres casos, así que no hay nada que decidir
// aquí (docs/landing.md, bloque 7).
//
// El mismo motivo descarta reutilizar el layout de `(auth)`: aunque el
// aspecto centrado es parecido, ese layout es específico de las pantallas de
// cuenta (registro, inicio de sesión, confirmación de correo) y ya redirige
// a quien tiene sesión — esta pantalla, en cambio, tiene que verse igual la
// tenga o no.
export default function LayoutLegal({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <Link
        href="/"
        className="mx-auto mb-8 font-display text-2xl font-bold text-brand-700 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
      >
        FormaLink
      </Link>
      {children}
    </main>
  );
}
