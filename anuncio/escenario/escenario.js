// El pintor del escenario. No decide nada: recibe un estado ya calculado por
// anuncio/escenario/guion.ts y lo deja en el DOM.
//
// Tres reglas, y de ellas depende que el render sea repetible:
//   1. Aquí no hay tiempo. Ni `transition`, ni `animation`, ni `setTimeout`:
//      el mismo fotograma tiene que dar exactamente la misma imagen siempre.
//   2. Las medidas no se escriben aquí. Vienen en AJUSTES, que sale de
//      `medidas.ts`, para no tener dos sitios que digan dónde va el portátil.
//   3. Aquí no se calcula nada del movimiento. La cámara llega resuelta en
//      `estado.camara` (traslación y escala), y las posiciones del cursor y
//      del pulso llegan ya en coordenadas del lienzo.

/* global PLAN, AJUSTES */

const el = (id) => document.getElementById(id);

const nodos = {
  fondo: el("fondo"),
  fondoPrevio: el("fondo-previo"),
  contenido: el("contenido"),
  camara: el("camara"),
  portatil: el("portatil"),
  pantalla: el("pantalla"),
  captura: el("captura"),
  peana: el("peana"),
  doble: el("doble"),
  separador: el("separador"),
  mitades: [el("mitad-0"), el("mitad-1")],
  etiquetasMitad: [el("etiqueta-mitad-0"), el("etiqueta-mitad-1")],
  rotulosMitad: [el("rotulo-mitad-0"), el("rotulo-mitad-1")],
  scrimArriba: el("scrim-arriba"),
  scrimAbajo: el("scrim-abajo"),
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
  const { PANTALLA, MARCO, MITADES, TEXTOS, SCRIM } = a;
  const sombra =
    "0 16px 32px -8px rgb(15 23 42 / 0.10), 0 64px 128px -48px rgb(15 23 42 / 0.20)";

  // El portátil: bisel sólido alrededor de una pantalla de 1200×750.
  Object.assign(nodos.portatil.style, {
    left: `${PANTALLA.x - MARCO.bisel}px`,
    top: `${PANTALLA.y - MARCO.bisel}px`,
    width: `${PANTALLA.ancho + MARCO.bisel * 2}px`,
    height: `${PANTALLA.alto + MARCO.bisel * 2}px`,
    padding: `${MARCO.bisel}px`,
    borderRadius: `${MARCO.radioExterior}px`,
    background: a.COLOR.slate900,
    boxShadow: sombra,
  });
  Object.assign(nodos.pantalla.style, {
    width: `${PANTALLA.ancho}px`,
    height: `${PANTALLA.alto}px`,
    borderRadius: `${MARCO.radioPantalla}px`,
    // Filo de marca: separa el bisel del fondo cuando los dos son slate-900.
    boxShadow: "0 0 0 2px rgb(5 150 105 / 0.4)",
  });
  // Las capturas vienen al doble de densidad (ver DENSIDAD en capturar.ts), así
  // que se colocan a su tamaño CSS: a nivel 1 se ven igual, y al acercarse hay
  // píxel de sobra en vez de interpolación.
  nodos.captura.style.width = `${PANTALLA.ancho}px`;
  nodos.captura.style.height = "auto";
  Object.assign(nodos.peana.style, {
    left: `${PANTALLA.x + PANTALLA.ancho / 2 - MARCO.peana.ancho / 2}px`,
    top: `${PANTALLA.y + PANTALLA.alto + MARCO.bisel + MARCO.peana.separacion}px`,
    width: `${MARCO.peana.ancho}px`,
    height: `${MARCO.peana.alto}px`,
    borderRadius: `${MARCO.peana.alto / 2}px`,
  });

  // Las dos mitades del plano 5. Las pantallas van en el plató; sus textos,
  // en la capa de encima, así que se colocan aparte.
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
      boxShadow: sombra,
    });
    Object.assign(marco.querySelector(".pantalla-mitad").style, {
      width: `${MITADES.ancho}px`,
      height: `${MITADES.alto}px`,
      borderRadius: `${MARCO.radioPantalla}px`,
      boxShadow: "0 0 0 2px rgb(5 150 105 / 0.4)",
    });
    Object.assign(marco.querySelector("img").style, {
      width: `${MITADES.ancho}px`,
      height: "auto",
    });

    Object.assign(mitad.querySelector(".peana-mitad").style, {
      left: `${MITADES.ancho / 2 + MARCO.bisel - MITADES.peana.ancho / 2}px`,
      top: `${MITADES.y + MITADES.alto + MARCO.bisel + MITADES.peana.separacion}px`,
      width: `${MITADES.peana.ancho}px`,
      height: `${MITADES.peana.alto}px`,
      borderRadius: `${MITADES.peana.alto / 2}px`,
    });

  });

  Object.assign(nodos.separador.style, {
    left: `${a.lienzo.ancho / 2 - MITADES.separador.grosor / 2}px`,
    width: `${MITADES.separador.grosor}px`,
    top: `${a.SEPARADOR.desde}px`,
    height: `${a.SEPARADOR.hasta - a.SEPARADOR.desde}px`,
  });

  // Opacas y de canto recto, a propósito: ver SCRIM en medidas.ts.
  Object.assign(nodos.scrimArriba.style, {
    top: "0",
    height: `${SCRIM.alto}px`,
    background: SCRIM.color,
  });
  Object.assign(nodos.scrimAbajo.style, {
    top: `${a.lienzo.alto - SCRIM.alto}px`,
    height: `${SCRIM.alto}px`,
    background: SCRIM.color,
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

  // La cámara: un punto p del plató acaba en t + zoom · p. El orden importa.
  const c = estado.camara;
  nodos.camara.style.transform = `translate(${c.tx}px, ${c.ty}px) scale(${c.zoom})`;

  // Las bandas, al compás del acercamiento y cada una solo si hay texto suyo.
  nodos.scrimArriba.style.opacity = String(estado.scrim.arriba);
  nodos.scrimAbajo.style.opacity = String(estado.scrim.abajo);

  // Portátil
  if (estado.portatil) {
    nodos.portatil.style.display = "block";
    nodos.peana.style.display = "block";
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
      const img = nodos.mitades[i].querySelector("img");
      if (img.getAttribute("src") !== `../capturas/${lado.imagen}`) {
        img.src = `../capturas/${lado.imagen}`;
      }
      // Los textos van en la capa de encima: no se acercan, se desplazan con
      // la cámara para seguir cayendo sobre su pantalla y se acoplan a la
      // banda de su borde cuando el plano se cierra sobre una mitad.
      const etiqueta = nodos.etiquetasMitad[i];
      etiqueta.textContent = lado.etiqueta;
      etiqueta.style.opacity = String(lado.opacidadEtiqueta);
      etiqueta.style.transform = `translateX(${lado.desplazamientoX}px)`;
      const rotulo = nodos.rotulosMitad[i];
      rotulo.textContent = lado.rotulo;
      rotulo.style.opacity = String(lado.opacidadRotulo);
      rotulo.style.top = `${lado.rotuloY}px`;
      rotulo.style.transform = `translateX(${lado.desplazamientoX}px)`;
    });
  } else {
    nodos.doble.style.display = "none";
    for (const nodo of [...nodos.etiquetasMitad, ...nodos.rotulosMitad]) {
      nodo.style.opacity = "0";
    }
  }

  // Textos
  const porEstilo = (estilo) => estado.rotulos.find((r) => r.estilo === estilo) ?? null;
  texto(nodos.rotuloCentro, porEstilo("apertura"));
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

  // Cursor. La punta es el origen de la transformación, así que escalarlo no
  // la mueve: sigue cayendo en el píxel que mandó el guion.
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
    Object.assign(nodos.pulso.style, {
      display: "block",
      left: `${estado.pulso.x - estado.pulso.radio}px`,
      top: `${estado.pulso.y - estado.pulso.radio}px`,
      width: `${estado.pulso.radio * 2}px`,
      height: `${estado.pulso.radio * 2}px`,
      background: AJUSTES.PULSO.color,
      opacity: String(estado.pulso.opacidad),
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
