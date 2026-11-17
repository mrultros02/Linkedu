import { notFound } from "next/navigation";

import { BarraInferior } from "@/components/layout/BarraInferior";
import { EmpresaPantalla } from "@/components/perfil/EmpresaPantalla";
import { idRutaSchema } from "@/schemas/perfil";
import { obtenerVisitante } from "@/server/auth/session";
import { registrarVisitaEmpresa } from "@/server/actions/visitas";
import { obtenerRutaPerfilPropio, obtenerVistaEmpresa } from "@/server/queries/perfil";

// Vista del perfil de una empresa, sin edición (docs/producto.md): descripción,
// sectores, web (pública para cualquiera, incluido el invitado), distintivo de
// verificación, catálogo de cursos, alianzas aceptadas y búsquedas abiertas.
export const dynamic = "force-dynamic";

export default async function PaginaPerfilEmpresa({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: idSinValidar } = await params;
  const analisis = idRutaSchema.safeParse(idSinValidar);
  if (!analisis.success) notFound();

  const visitante = await obtenerVisitante();
  const vista = await obtenerVistaEmpresa(analisis.data, visitante);
  if (vista === null) notFound();

  const rutaPerfilPropio = visitante.tipo === "usuario" ? await obtenerRutaPerfilPropio(visitante.usuario) : null;

  // Dato personal (skill rgpd-privacidad): ver el comentario de
  // registrarVisitaEmpresa para qué se guarda y por qué.
  await registrarVisitaEmpresa(visitante, vista.empresa.id, vista.empresa.userId);

  return (
    <>
      <EmpresaPantalla vista={vista} visitante={visitante} />
      <BarraInferior rutaPerfilPropio={rutaPerfilPropio} />
    </>
  );
}
