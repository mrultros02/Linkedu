// Todo lo que se lee en el anuncio. Aprobado el 2026-11-25 (`anuncio/guion.md`).
//
// Reglas, de `docs/landing.md`: trato de tú, ni cifras ni testimonios, ni
// precio ni premium, y nada que la aplicación no haga hoy.

/** Plano 1. Tres cortes secos; el texto es lo único que cambia de verdad. */
export const APERTURA = ["Una red.", "Un sector.", "El formador exacto."];

/** Planos 2, 3 y 4: un rótulo por plano, en la franja de arriba. */
export const ROTULOS = {
  formulario: "La empresa publica lo que busca.",
  encaje: "No es suerte. Es encaje.",
  sectores: "Un color para cada sector.",
};

/** Plano 5: un rótulo por lado, dos verbos y dos personas distintas. */
export const DOBLE = {
  etiquetaIzquierda: "El formador",
  etiquetaDerecha: "La empresa",
  rotuloIzquierda: "Se postula.",
  rotuloDerecha: "Lo acepta.",
};

/** Plano 6: el titular ya aprobado de la bienvenida, no un mensaje nuevo. */
export const CIERRE = {
  logo: "FormaLink",
  frase: "Encuentra al formador exacto de tu sector.",
};

/**
 * Descripción del vídeo para quien no puede verlo, en la línea de los textos
 * alternativos de las capturas de la bienvenida. No va dentro del vídeo: es
 * para acompañarlo si algún día se publica en una página.
 */
export const DESCRIPCION =
  "Anuncio de 30 segundos sin voz, con música y texto en pantalla. Una empresa de formación " +
  "escribe una búsqueda en FormaLink y marca las habilidades que exige; la plataforma le enseña " +
  "una formadora que encaja al 100 %. El fondo cambia de color al cambiar de sector. Al final, " +
  "en pantalla partida, un formador se postula a una búsqueda y la empresa lo acepta.";
