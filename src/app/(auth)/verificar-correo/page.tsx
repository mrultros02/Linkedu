import Link from "next/link";
import { redirect } from "next/navigation";

import { Tarjeta } from "@/components/ui/Tarjeta";
import { obtenerUsuario } from "@/server/auth/session";

export default async function PaginaVerificarCorreo() {
  const usuario = await obtenerUsuario();
  if (usuario?.emailVerified) redirect("/");

  return (
    <Tarjeta className="space-y-4 text-center">
      <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">Confirma tu correo</h1>

      <p className="text-sm text-slate-600">
        Te hemos enviado un enlace de confirmación{usuario ? ` a ${usuario.email}` : ""}. Tienes
        que abrirlo para que tu cuenta quede confirmada.
      </p>

      <p className="rounded-lg border border-info-600/20 bg-info-50 px-3 py-2 text-left text-sm text-info-600">
        Estás en un entorno de desarrollo: en vez de un correo real, el enlace de confirmación
        aparece impreso en la <strong>consola del servidor</strong> (la terminal donde se ejecuta{" "}
        <code className="rounded bg-white/60 px-1 font-mono text-xs">npm run dev</code>). Copia ese
        enlace y ábrelo en el navegador para confirmar el correo.
      </p>

      <p className="text-sm text-slate-600">
        ¿Te has equivocado de cuenta?{" "}
        <Link href="/entrar" className="font-medium text-brand-700 hover:underline">
          Entra con otra
        </Link>{" "}
        o{" "}
        <Link href="/registro" className="font-medium text-brand-700 hover:underline">
          crea una nueva
        </Link>
        .
      </p>
    </Tarjeta>
  );
}
