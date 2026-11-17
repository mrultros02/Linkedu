import Link from "next/link";

// Layout compartido de las pantallas de cuentas: registro, inicio de sesión y
// confirmación de correo. Centrado y sin distracciones, nada del feed todavía.
export default function LayoutAuth({ children }: { children: React.ReactNode }) {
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
