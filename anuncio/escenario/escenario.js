// El pintor del escenario. No decide nada: recibe un estado ya calculado por
// anuncio/escenario/guion.ts y lo deja en el DOM.
//
// Dos reglas, y de ellas depende que el render sea repetible:
//   1. Aquí no hay tiempo. Ni `transition`, ni `animation`, ni `setTimeout`:
//      el mismo fotograma tiene que dar exactamente la misma imagen siempre.
//   2. Las medidas no se escriben aquí. Vienen en AJUSTES, que sale de
//      `medidas.ts`, para no tener dos sitios que digan dónde va el portátil.

/* global PLAN, AJUSTES */

const el = (id) => document.getElementById(id);

const nodos = {
  fondo: el("fondo"),
  fondoPrevio: el("fondo-previo"),
  contenido: el("contenido"),
  portatil: el("portatil"),
  pantalla: el("pantalla"),
  captura: el("captura"),
  peana: el("peana"),
  doble: el("doble"),
  separador: el("separador"),
  mitades: [el("mitad-0"), el("mitad-1")],
  rotuloCentro: el("rotulo-centro"),
  rotuloArriba: el("rotulo-arriba"),
  rotuloAbajo: el("rotulo-abajo"),
  cierre: el("cierre"),
  logo: el("logo"),
  frase: el("frase"),
  cursor: el("cursor"),
  pulso: el("pulso"),
  velo: el("velo"),
};

/** Coloca todo lo que no cambia de un fotograma a otro. */
function montar(a) {
  const { PANTALLA, MARCO, MITADES, TEXTOS } = a;

  // El portátil: bisel sólido alrededor de una pantalla de 1200×750.
  Object.assign(nodos.portatil.style, {
    left: `${PANTALLA.x - MARCO.bisel}px`,
    top: `${PANTALLA.y - MARCO.bisel}px`,
    width: `${PANTALLA.ancho + MARCO.bisel * 2}px`,
    height: `${PANTALLA.alto + MARCO.bisel * 2}px`,
    padding: `${MARCO.bisel}px`,
    borderRadius: `${MARCO.radioExterior}px`,
    background: a.COLOR.slate900,
    boxShadow:
      "0 16px 32px -8px rgb(15 23 42 / 0.10), 0 64px 128px -48px rgb(15 23 42 / 0.20)",
  });
  Object.assign(nodos.pantalla.style, {
    width: `${PANTALLA.ancho}px`,
    height: `${PANTALLA.alto}px`,
    borderRadius: `${MARCO.radioPantalla}px`,
    // Filo de marca: separa el bisel del fondo cuando los dos son slate-900.
    boxShadow: "0 0 0 2px rgb(5 150 105 / 0.4)",
  });
  Object.assign(nodos.peana.style, {
    left: `${PANTALLA.x + PANTALLA.ancho / 2 - MARCO.peana.ancho / 2}px`,
    top: `${PANTALLA.y + PANTALLA.alto + MARCO.bisel + MARCO.peana.separacion}px`,
    width: `${MARCO.peana.ancho}px`,
    height: `${MARCO.peana.alto}px`,
    borderRadius: `${MARCO.peana.alto / 2}px`,
  });

  // Las dos mitades del plano 5.
  nodos.mitades.forEach((mitad, i) => {
    const centro = MITADES.centros[i];
    Object.assign(mitad.style, {
      left: `${centro - MITADES.ancho / 2 - MARCO.bisel}px`,
      width: `${MITADES.ancho + MARCO.bisel * 2}px`,
    });

    const marco = mitad.querySelector(".marco-mitad");
    Object.assign(marco.style, {
      position: "absolute",
      left: "0",
      top: `${MITADES.y - MARCO.bisel}px`,
      width: `${MITADES.ancho + MARCO.bisel * 2}px`,
      height: `${MITADES.alto + MARCO.bisel * 2}px`,
      padding: `${MARCO.bisel}px`,
      borderRadius: `${MARCO.radioExterior}px`,
      background: a.COLOR.slate900,
      boxShadow:
        "0 16px 32px -8px rgb(15 23 42 / 0.10), 0 64px 128px -48px rgb(15 23 42 / 0.20)",
    });
    Object.assign(marco.querySelector(".pantalla-mitad").style, {
      width: `${MITADES.ancho}px`,
      height: `${MITADES.alto}px`,
      borderRadius: `${MARCO.radioPantalla}px`,
      boxShadow: "0 0 0 2px rgb(5 150 105 / 0.4)",
    });

    Object.assign(mitad.querySelector(".peana-mitad").style, {
      left: `${MITADES.ancho / 2 + MARCO.bisel - MITADES.peana.ancho / 2}px`,
      top: `${MITADES.y + MITADES.alto + MARCO.bisel + MITADES.peana.separacion}px`,
      width: `${MITADES.peana.ancho}px`,
      height: `${MITADES.peana.alto}px`,
      borderRadius: `${MITADES.peana.alto / 2}px`,
    });

    mitad.querySelector(".etiqueta-mitad").style.top = `${TEXTOS.etiquetaMitadY}px`;
    mitad.querySelector(".rotulo-mitad").style.top = `${TEXTOS.rotuloMitadY}px`;
  });

  Object.assign(nodos.separador.style, {
    left: `${a.lienzo.ancho / 2 - MITADES.separador.grosor / 2}px`,
    width: `${MITADES.separador.grosor}px`,
    top: `${a.SEPARADOR.desde}px`,
    bottom: `${a.lienzo.alto - a.SEPARADOR.hasta}px`,
  });

  nodos.rotuloArriba.style.top = `${TEXTOS.rotuloY}px`;
  nodos.rotuloAbajo.style.top = `${TEXTOS.etiquetaY}px`;
  nodos.cursor.style.height = `${a.CURSOR.alto}px`;
  nodos.cursor.style.width = `${(a.CURSOR.alto * 24) / 36}px`;
}

function texto(nodo, rotulo) {
  if (!rotulo) {
    nodo.style.opacity = "0";
    return;
  }
  nodo.textContent = rotulo.texto;
  nodo.style.opacity = String(rotulo.opacidad);
  const centrado = nodo.id === "rotulo-centro" ? "translateY(-50%) " : "";
  nodo.style.transform = `${centrado}scale(${rotulo.escala})`;
}

/** Deja el DOM como tiene que salir en este fotograma. */
function pintar(estado) {
  nodos.fondo.style.background = estado.fondo;
  nodos.fondo.style.opacity = String(estado.mezcla);
  nodos.fondoPrevio.style.background = estado.fondoPrevio ?? estado.fondo;

  nodos.contenido.style.opacity = String(estado.opacidad);

  // Portátil
  if (estado.portatil) {
    nodos.portatil.style.display = "block";
    nodos.peana.style.display = "block";
    nodos.portatil.style.transform = `scale(${estado.portatil.escala})`;
    if (nodos.captura.getAttribute("src") !== `../capturas/${estado.portatil.imagen}`) {
      nodos.captura.src = `../capturas/${estado.portatil.imagen}`;
    }
    nodos.captura.style.top = `${-estado.portatil.desplazamientoY}px`;
  } else {
    nodos.portatil.style.display = "none";
    nodos.peana.style.display = "none";
  }

  // Pantalla doble
  if (estado.mitades) {
    nodos.doble.style.display = "block";
    estado.mitades.forEach((lado, i) => {
      const mitad = nodos.mitades[i];
      const img = mitad.querySelector("img");
      if (img.getAttribute("src") !== `../capturas/${lado.imagen}`) {
        img.src = `../capturas/${lado.imagen}`;
      }
      mitad.querySelector(".etiqueta-mitad").textContent = lado.etiqueta;
      const rotulo = mitad.querySelector(".rotulo-mitad");
      rotulo.textContent = lado.rotulo;
      rotulo.style.opacity = String(lado.opacidadRotulo);
    });
  } else {
    nodos.doble.style.display = "none";
  }

  // Textos
  const porEstilo = (estilo) => estado.rotulos.find((r) => r.estilo === estilo) ?? null;
  texto(nodos.rotuloCentro, porEstilo("rotulo"));
  texto(nodos.rotuloArriba, porEstilo("subrotulo"));
  texto(nodos.rotuloAbajo, porEstilo("micro"));

  // Cierre
  if (estado.cierre) {
    nodos.cierre.style.display = "block";
    nodos.logo.textContent = estado.cierre.logo;
    nodos.logo.style.transform = `translateY(-50%) scale(${estado.cierre.escalaLogo})`;
    nodos.frase.textContent = estado.cierre.frase;
    nodos.frase.style.opacity = String(estado.cierre.opacidadFrase);
  } else {
    nodos.cierre.style.display = "none";
  }

  // Cursor
  if (estado.cursor) {
    nodos.cursor.style.display = "block";
    nodos.cursor.style.transform =
      `translate(${estado.cursor.x - 2}px, ${estado.cursor.y - 2}px) scale(${estado.cursor.escala})`;
  } else {
    nodos.cursor.style.display = "none";
  }

  // Pulso del clic: crece y se va. Nunca lleva él solo el significado del
  // cambio — siempre cambia además el texto real del botón en la captura.
  if (estado.pulso) {
    const radio = 24 + 96 * estado.pulso.progreso;
    Object.assign(nodos.pulso.style, {
      display: "block",
      left: `${estado.pulso.x - radio}px`,
      top: `${estado.pulso.y - radio}px`,
      width: `${radio * 2}px`,
      height: `${radio * 2}px`,
      opacity: String(0.3 * (1 - estado.pulso.progreso)),
    });
  } else {
    nodos.pulso.style.display = "none";
  }

  nodos.velo.style.background = estado.velo ? estado.velo.color : "transparent";
  nodos.velo.style.opacity = String(estado.velo ? estado.velo.opacidad : 0);
}

/**
 * Carga todas las capturas antes de pintar nada: si una imagen llegara tarde,
 * ese fotograma saldría vacío y el vídeo tendría un parpadeo.
 */
async function precargar(plan) {
  const rutas = new Set();
  for (const estado of plan) {
    if (estado.portatil) rutas.add(`../capturas/${estado.portatil.imagen}`);
    for (const lado of estado.mitades ?? []) rutas.add(`../capturas/${lado.imagen}`);
  }
  await Promise.all(
    [...rutas].map(
      (ruta) =>
        new Promise((listo, fallo) => {
          const img = new Image();
          img.onload = () => listo(img.decode().catch(() => undefined));
          img.onerror = () => fallo(new Error(`No carga la captura ${ruta}`));
          img.src = ruta;
        }),
    ),
  );
  await document.fonts.ready;
}

// El renderizador llama a estas dos; abrir la página a mano usa ?fotograma=N.
window.escenario = {
  montar: () => montar(AJUSTES),
  precargar: () => precargar(PLAN),
  pintar: (n) => pintar(PLAN[n]),
  total: () => PLAN.length,
};

if (typeof PLAN !== "undefined") {
  montar(AJUSTES);
  const n = Number(new URLSearchParams(location.search).get("fotograma") ?? 0);
  precargar(PLAN).then(() => pintar(PLAN[Math.min(Math.max(n, 0), PLAN.length - 1)]));
}
