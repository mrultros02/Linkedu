import { redirect } from "next/navigation";

import { obtenerUsuario } from "@/server/auth/session";
import { listarSectores } from "@/server/queries/sectores";

import { FormularioRegistro } from "./FormularioRegistro";

export default async function PaginaRegistro() {
  const usuario = await obtenerUsuario();
  if (usuario) redirect("/");

  const sectores = await listarSectores();

  return <FormularioRegistro sectores={sectores} />;
}
