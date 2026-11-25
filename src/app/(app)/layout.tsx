import { redirect } from "next/navigation";

import { ArmazonApp } from "@/components/layout/ArmazonApp";
import { obtenerVisitante } from "@/server/auth/session";

// Guardia de sesión del resto de la aplicación. Aquí se aplica la primera
// decisión de interfaz: sin sesión y sin haber entrado como invitado, la
// primera pantalla es el inicio de sesión (docs/producto.md). La portada
// vive fuera de este grupo (grupo `(inicio)`) porque, a partir de la
// bienvenida, es la única pantalla que decide algo distinto para el
// anónimo.
export default async function LayoutApp({ children }: { children: React.ReactNode }) {
  const visitante = await obtenerVisitante();
  if (visitante.tipo === "anonimo") redirect("/entrar");

  return <ArmazonApp visitante={visitante}>{children}</ArmazonApp>;
}
