import { redirect } from "next/navigation";

import { BarraSuperior } from "@/components/layout/BarraSuperior";
import { obtenerVisitante } from "@/server/auth/session";
import { contarConversacionesSinLeer } from "@/server/queries/mensajes";
import { obtenerIdentidadDeBarra } from "@/server/queries/usuarios";

// Armazón de la aplicación. Aquí se aplica la primera decisión de interfaz:
// sin sesión y sin haber entrado como invitado, la primera pantalla es el
// inicio de sesión (docs/producto.md).
export default async function LayoutApp({ children }: { children: React.ReactNode }) {
  const visitante = await obtenerVisitante();
  if (visitante.tipo === "anonimo") redirect("/entrar");

  // Las dos cosas que la barra superior necesita en TODAS las pantallas, en
  // un solo sitio: así ninguna pantalla se olvida de pasarlas.
  const [identidad, mensajesSinLeer] =
    visitante.tipo === "usuario"
      ? await Promise.all([
          obtenerIdentidadDeBarra(visitante.usuario),
          contarConversacionesSinLeer(visitante.usuario),
        ])
      : [{ sectorCodigo: null, foto: null }, 0];

  return (
    <div className="min-h-screen">
      <BarraSuperior
        visitante={visitante}
        sectorPropio={identidad.sectorCodigo}
        foto={identidad.foto}
        mensajesSinLeer={mensajesSinLeer}
      />
      {children}
    </div>
  );
}
