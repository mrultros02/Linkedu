import { redirect } from "next/navigation";

import { entrarComoInvitado } from "@/server/actions/cuentas";
import { obtenerUsuario } from "@/server/auth/session";

import { FormularioEntrar } from "./FormularioEntrar";

// Es la primera pantalla de quien no ha entrado (docs/producto.md).
export default async function PaginaEntrar() {
  const usuario = await obtenerUsuario();
  if (usuario) redirect("/");

  return (
    <>
      <FormularioEntrar />

      <div className="mt-6 border-t border-slate-200 pt-5 text-center">
        <form action={entrarComoInvitado}>
          <button
            type="submit"
            className="font-medium text-brand-700 hover:underline"
          >
            Entrar como invitado
          </button>
        </form>
        <p className="mt-1.5 text-xs text-slate-500">
          Puedes mirar el feed, los perfiles y las búsquedas. Para participar hace falta cuenta.
        </p>
      </div>
    </>
  );
}
