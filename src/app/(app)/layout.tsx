import { redirect } from "next/navigation";

import { BarraSuperior } from "@/components/layout/BarraSuperior";
import { obtenerVisitante } from "@/server/auth/session";
import { obtenerSectorDeUsuario } from "@/server/queries/usuarios";

// Armazón de la aplicación. Aquí se aplica la primera decisión de interfaz:
// sin sesión y sin haber entrado como invitado, la primera pantalla es el
// inicio de sesión (docs/producto.md).
export default async function LayoutApp({ children }: { children: React.ReactNode }) {
  const visitante = await obtenerVisitante();
  if (visitante.tipo === "anonimo") redirect("/entrar");

  const sectorPropio =
    visitante.tipo === "usuario" ? await obtenerSectorDeUsuario(visitante.usuario) : null;

  return (
    <div className="min-h-screen">
      <BarraSuperior visitante={visitante} sectorPropio={sectorPropio} />
      {children}
    </div>
  );
}
