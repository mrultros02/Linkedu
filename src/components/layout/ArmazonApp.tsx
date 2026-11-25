import { BarraSuperior } from "@/components/layout/BarraSuperior";
import { contarConversacionesSinLeer } from "@/server/queries/mensajes";
import { obtenerIdentidadDeBarra } from "@/server/queries/usuarios";
import type { Visitante } from "@/server/auth/session";

type Props = {
  visitante: Visitante;
  children: React.ReactNode;
};

// Armazón de la aplicación: pinta la barra superior en todas las pantallas
// con sesión o invitado. El `redirect("/entrar")` para el anónimo vive en
// cada layout que lo necesite (docs/producto.md), no aquí.
export async function ArmazonApp({ visitante, children }: Props) {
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
