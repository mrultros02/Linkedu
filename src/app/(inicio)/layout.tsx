import { ArmazonApp } from "@/components/layout/ArmazonApp";
import { obtenerVisitante } from "@/server/auth/session";

// La portada vive en su propio grupo, fuera de `(app)`, por una razón: es la
// única pantalla a la que se puede llegar sin sesión, y la bienvenida que ve
// el anónimo lleva su propia cabecera. Las demás rutas siguen pasando por el
// layout de `(app)`, que redirige al anónimo a /entrar.
// `BarraSuperior` se pinta aquí y no en la página a propósito: así queda por
// encima de la frontera de Suspense y no desaparece mientras `loading.tsx`
// dibuja el esqueleto del feed.
export default async function LayoutInicio({ children }: { children: React.ReactNode }) {
  const visitante = await obtenerVisitante();
  // La bienvenida sin sesión lleva su propia cabecera (docs/guia-visual.md, decisión 15).
  if (visitante.tipo === "anonimo") return children;
  return <ArmazonApp visitante={visitante}>{children}</ArmazonApp>;
}
