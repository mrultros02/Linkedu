import Image from "next/image";

// Bloque 5 de la bienvenida (docs/landing.md): tres capturas reales de la
// aplicación, con datos del seed. Las imágenes llegan en el commit siguiente;
// este componente ya trae escritos los tres pies de foto y los tres textos
// alternativos exactos, para que ese commit sea solo añadir los archivos en
// `public/landing/` y pasar `CAPTURAS_LANDING` a este componente desde
// `Bienvenida.tsx`. Hasta entonces, `Bienvenida.tsx` le pasa una lista
// vacía y el bloque no pinta nada (ver más abajo): mejor no mostrar la
// sección que dejarla a medias con huecos de imagen rotos.
export type Captura = {
  /** Ruta dentro de `public/landing/`, lista para pasar a `next/image`. */
  archivo: string;
  ancho: number;
  alto: number;
  pie: string;
  alt: string;
};

export const CAPTURAS_LANDING: Captura[] = [
  {
    archivo: "/landing/feed.png",
    ancho: 390,
    alto: 480,
    pie: "Tu feed mezcla publicaciones de empresas y formadores, filtradas por tu sector.",
    alt:
      "Vista del feed de FormaLink en el sector Cloud y DevOps, con publicaciones de empresas y " +
      "formadores y una búsqueda abierta destacada en verde porque encaja con el perfil que la " +
      "mira.",
  },
  {
    archivo: "/landing/buscar-formadores.png",
    ancho: 390,
    alto: 560,
    pie: "Busca formadores por sector y habilidades: la lista se ordena sola por quién encaja más.",
    alt:
      "Pestaña Formadores del buscador de FormaLink, con casillas de habilidades marcadas y una " +
      "lista de profesionales ordenada por porcentaje de encaje.",
  },
  {
    archivo: "/landing/busqueda-formador.png",
    ancho: 390,
    alto: 520,
    pie: "Cada búsqueda explica tu encaje habilidad por habilidad, antes de que te postules.",
    alt:
      "Pantalla de una búsqueda publicada por una empresa de formación, con el porcentaje de " +
      "encaje del profesional que la mira y las habilidades que le faltan, junto al botón para " +
      "postularse.",
  },
];

export function Capturas({ capturas }: { capturas: Captura[] }) {
  // Pantalla a medias, no: sin imágenes todavía, el bloque entero desaparece
  // en vez de enseñar un hueco roto o un marcador de posición.
  if (capturas.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <h2 className="font-display text-xl font-bold text-slate-900">Así se ve</h2>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {capturas.map((captura) => (
          <figure key={captura.archivo}>
            <Image
              src={captura.archivo}
              alt={captura.alt}
              width={captura.ancho}
              height={captura.alto}
              className="rounded-2xl border border-slate-200 shadow-card"
            />
            <figcaption className="mt-2 text-sm text-slate-600">{captura.pie}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
