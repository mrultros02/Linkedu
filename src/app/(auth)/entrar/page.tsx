import { redirect } from "next/navigation";

import { obtenerUsuario } from "@/server/auth/session";

import { FormularioEntrar } from "./FormularioEntrar";

export default async function PaginaEntrar() {
  const usuario = await obtenerUsuario();
  if (usuario) redirect("/");

  return <FormularioEntrar />;
}
