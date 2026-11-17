import { notFound } from "next/navigation";

import { BarraInferior } from "@/components/layout/BarraInferior";
import { PerfilProfesionalPantalla } from "@/components/perfil/PerfilProfesionalPantalla";
import { SinAccesoPerfil } from "@/components/perfil/SinAccesoPerfil";
import { idRutaSchema } from "@/schemas/perfil";
import { obtenerVisitante } from "@/server/auth/session";
import { registrarVisitaPerfilProfesional } from "@/server/actions/visitas";
import { obtenerRutaPerfilPropio, obtenerVistaPerfilProfesional } from "@/server/queries/perfil";

// Vista del perfil de un profesional, sin edición (docs/producto.md): es la
// pantalla que desbloquea el flujo principal ("la empresa abre su perfil y
// le escribe"; escribir llega en el siguiente paso).
export const dynamic = "force-dynamic";

export default async function PaginaPerfilProfesional({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: idSinValidar } = await params;
  const analisis = idRutaSchema.safeParse(idSinValidar);
  if (!analisis.success) notFound();

  const visitante = await obtenerVisitante();
  const resultado = await obtenerVistaPerfilProfesional(analisis.data, visitante);
  if (resultado === null) notFound();

  const rutaPerfilPropio = visitante.tipo === "usuario" ? await obtenerRutaPerfilPropio(visitante.usuario) : null;

  if (!resultado.ok) {
    return (
      <>
        <SinAccesoPerfil />
        <BarraInferior rutaPerfilPropio={rutaPerfilPropio} />
      </>
    );
  }

  // Dato personal (skill rgpd-privacidad): solo se registra con cuenta, nunca
  // en el propio perfil, y como mucho una vez al día (ver el comentario de
  // registrarVisitaPerfilProfesional).
  await registrarVisitaPerfilProfesional(visitante, resultado.vista.perfil.id, resultado.vista.perfil.userId);

  return (
    <>
      <PerfilProfesionalPantalla vista={resultado.vista} visitante={visitante} />
      <BarraInferior rutaPerfilPropio={rutaPerfilPropio} />
    </>
  );
}
