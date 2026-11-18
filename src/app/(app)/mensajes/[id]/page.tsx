// Un hilo de conversación. Solo lo ve quien participa: `obtenerConversacion`
// filtra por participante, así que un id de otra persona da 404 y no revela
// ni con quién habla ni que esa conversación exista.
import Link from "next/link";
import { notFound } from "next/navigation";

import { BarraInferior } from "@/components/layout/BarraInferior";
import { Hilo } from "@/components/mensajes/Hilo";
import { idRutaSchema } from "@/schemas/perfil";
import { exigirUsuario } from "@/server/auth/session";
import { marcarLeidos, obtenerConversacion } from "@/server/queries/mensajes";
import { obtenerRutaPerfilPropio } from "@/server/queries/perfil";

export const dynamic = "force-dynamic";

export default async function Conversacion({ params }: { params: Promise<{ id: string }> }) {
  const usuario = await exigirUsuario();
  const { id } = await params;

  const analisis = idRutaSchema.safeParse(id);
  if (!analisis.success) notFound();

  const conversacion = await obtenerConversacion(analisis.data, usuario);
  if (!conversacion) notFound();

  // Abrir el hilo es leerlo: se marcan aquí, no al pintar cada mensaje.
  await marcarLeidos(conversacion.id, usuario);

  const rutaPerfilPropio = await obtenerRutaPerfilPropio(usuario);

  return (
    <main className="mx-auto max-w-2xl px-4 py-6 pb-24 sm:px-6 lg:pb-6">
      <Link href="/mensajes" className="inline-flex min-h-11 items-center text-sm font-medium text-brand-700 hover:underline">
        ← Conversaciones
      </Link>
      <h1 className="sr-only">Conversación con {conversacion.interlocutor.nombre}</h1>

      <div className="mt-2">
        <Hilo conversacion={conversacion} />
      </div>

      <BarraInferior rutaPerfilPropio={rutaPerfilPropio} />
    </main>
  );
}
