# Anuncio de 30 segundos

Última actualización: 2026-11-25

Pieza de vídeo **separada de la aplicación**: 16:9, **1920×1080**, **30 fps**, **900 fotogramas
exactos**, **sin voz**. Solo música y texto; la música se añade fuera, en un editor, así que el
MP4 que sale de aquí **no lleva pista de audio**.

Nada de esto toca `src/`, `prisma/` ni `tests/`. Todo vive en `anuncio/`, y lo único que se ha
tocado fuera es una línea de `.gitignore` para `anuncio/salida/`.

## Reglas que no se discuten

- **Nada generado por IA**: ni personas, ni voces, ni fondos de imagen. Lo que se ve de la
  aplicación son **capturas de la aplicación real** con los datos iniciales ficticios; los fondos
  son degradados de color hechos con los tokens de `docs/guia-visual.md`.
- **Ni cifras de usuarios, ni testimonios, ni logos de clientes.** Tampoco **precio ni premium**:
  en 30 segundos no caben los avisos que la ley obliga a poner junto a los 15 € (`docs/landing.md`,
  sección 4), así que el anuncio no nombra ninguna de las dos cosas.
- **No se promete nada que hoy no funcione**: ni alianzas editables, ni seguir entre empresas, ni
  subir foto, ni publicaciones con imagen, ni tiempo real, ni avisos, ni exportar a CSV. Y ninguna
  URL ni correo: la aplicación corre en local y no hay a dónde mandar a nadie.
- **Solo perfiles con retrato.** Iván, Noa, Carla, Elena y Hugo no tienen retrato en los datos
  iniciales, así que no salen: ni su avatar de iniciales ni su nombre junto a uno.
- **Se graba contra producción** (`npm run build` + `npm start`), nunca contra `npm run dev`: el
  indicador de desarrollo de Next vive en un shadow root y se cuela en la imagen (`docs/landing.md`,
  "Lo que se aprendió construyendo"). El guion de captura se niega a trabajar si lo detecta.
- **La base de datos vuelve al seed después de cada grabación**, y se comprueba. Ver "Los datos"
  más abajo.

## Los seis planos

| # | Fotogramas | Segundos | Qué se ve | Cámara | Rótulo |
|---|---|---|---|---|---|
| 1 | 0-150 | 0-5 | Tres cortes secos, **cada frase con su fondo**: verde de marca, verde oscuro y el granate de Ciberseguridad | — | «Una red.» · «Un sector.» · «El formador exacto.» |
| 2 | 150-330 | 5-11 | NébulaSec rellena el formulario real de `/busquedas/nueva`: el título letra a letra, los detalles, la modalidad y las tres habilidades **marcadas una a una** | entra al campo del título y acaba en las casillas de habilidades | «La empresa publica lo que busca.» |
| 3 | 330-450 | 11-15 | La misma búsqueda, en el portátil: **Lucía Fernández encaja al 100 %** | del portátil entero a la tarjeta de Lucía con la barra al 100 % | «No es suerte. Es encaje.» |
| 4 | 450-630 | 15-21 | El cursor cambia el desplegable de sector y el fondo que rodea al portátil pasa por **los cuatro colores de sector** | **ninguna, a propósito** | «Un color para cada sector.» + el nombre del sector |
| 5 | 630-810 | 21-27 | Pantalla doble: **Adrián se postula** (izquierda) y **DataMind lo acepta** (derecha) | plano general → mitad izquierda → **corte** → mitad derecha → plano general | «Se postula.» / «Lo acepta.» |
| 6 | 810-900 | 27-30 | Plano general, logotipo y frase | — | «Encuentra al formador exacto de tu sector.» |

Los tiempos de arriba son los aprobados, pero **el único sitio donde mandan de verdad** es
`anuncio/escenario/tiempos.ts`: ahí está cada corte, cada fundido, cada salto del cursor y cada
nivel de cámara, en fotogramas, para poder ajustarlos al ritmo de la música sin tocar nada más.

El plano 1 va a **45/45/60 fotogramas** (1,5 s · 1,5 s · 2 s). Está cortado para **120 BPM**: a ese
tempo un tiempo son 15 fotogramas, así que las dos primeras frases duran tres tiempos y la tercera
cuatro, y los tres cortes caen sobre un golpe. Con otro tempo, con BPM *b* un tiempo son 1800/*b*
fotogramas y es lo único que hay que recalcular.

El plano 5 reparte sus 180 fotogramas en **tramos que suman exactos**: espera · viaje · asiento ·
sostenido izquierda · corte · asiento · sostenido derecha · regreso · cola. Antes se describía con
tres números que sumaban 133 y dejaban 47 fotogramas sin nombre al final del plano; ahora no sobra
ninguno y `comprobarTiempos` falla si dejan de sumar 180.

**El paso de una mitad a la otra es un corte seco con un fundido corto**, no un desplazamiento de
cámara: la imagen se va, la cámara salta y la imagen vuelve, seis fotogramas cada cosa. Cruzar en
línea recta a nivel de mitad eran veinte fotogramas de movimiento lateral, y en seis segundos ya
hay un acercamiento y un alejamiento.

**Los rótulos de cada mitad entran al terminar el acercamiento**, no con el clic: a la izquierda al
acabar el acercamiento, a la derecha al caer el corte. Así la pantalla nunca se queda encuadrada y
muda esperando a que se pulse algo. Y se apagan con el alejamiento, al mismo compás que la banda.

Los textos del plano 1 y la frase de cierre son firmes. La frase de cierre es **el titular ya
aprobado de la bienvenida** (`docs/landing.md`, decisión 6): el anuncio no estrena mensaje.

## La cámara

Hasta la primera versión el portátil se veía siempre entero, a escala 1:1 dentro de un lienzo de
1920 px. Eso dejaba el texto de la aplicación a 16 px en un 1080p: en una pantalla, ilegible; en un
proyector, directamente ausente. Por eso hay cámara.

**Qué es.** Una traslación y una escala sobre el plató entero: un punto *p* acaba en *t + zoom · p*.
A nivel 1 con el foco en el centro, la transformación es la identidad, así que un plano que no se
acerca se ve exactamente igual que antes de que la cámara existiera. Se mueve con la **misma curva
`easeInOutCubic`** que el cursor y los fundidos; no hay una segunda curva en toda la pieza.

**Qué se mueve y qué no.** El plató (el portátil, las dos pantallas del plano 5) va dentro de la
cámara y crece con ella. Los rótulos, las bandas, el cursor y el pulso van **encima** y mantienen su
tamaño: el texto mide lo mismo en un plano general y en un primer plano, y el puntero de 36 px no
tapa la casilla a la que apunta. La punta del cursor sigue cayendo en el píxel exacto porque el
origen de su transformación es la punta.

**A dónde mira.** A los puntos de `capturas/planos.json`, que los midió `capturar.ts` en el DOM de
la aplicación real: el campo del título, cada casilla de habilidad, la tarjeta del 100 %, el botón
de cada mitad. Si un nivel dejara ver fondo por los lados de una pantalla que debería llenar el
lienzo, el foco se corre lo justo para evitarlo (por eso la tercera casilla, que cae muy a la
izquierda, deja el cursor a la izquierda del centro en vez de llevarse la cámara fuera de la
captura).

**Los niveles**, todos en `tiempos.ts`:

| Plano | Nivel | Por qué |
|---|---|---|
| 2 · título | 2,1 | un texto de 16 px pasa a 34 px |
| 2 · detalles | 1,9 | más texto a la vista, un poco más atrás |
| 2 · modalidad | 2,0 | |
| 2 · habilidades | 2,3 | las casillas son lo más pequeño del plano |
| 3 · encaje | 2,0 | la tarjeta de Lucía mide 302 px y entra entera |
| 4 · sectores | **1** | ver abajo |
| 5 · cada mitad | 2,25 | mínimo 2,23 para que la mitad llene el lienzo |

**El plano 4 no se acerca, y es una decisión.** Ese plano no va de leer la pantalla sino del color
que la rodea: acercarse dejaría fuera el degradado de sector, que es justo lo que cambia. Lo que
hay que leer ahí —el nombre del sector— va en la micro-etiqueta de abajo, a 36 px.

**Todos los planos abren en 1** y se acercan. Un plano que empieza ya cerca no deja ver dónde está.

**Las bandas.** En cuanto la cámara se acerca, la pantalla de la aplicación —casi blanca— llena el
lienzo y el rótulo blanco se queda ilegible encima, además de chocar con el texto de la propia
aplicación. Lo tapa una banda de 180 px en el borde donde haya rótulo, que entra y sale **con el
nivel de cámara**, no con el plano: por eso el plano 4 no la ve nunca, y por eso al alejarse se va
al mismo compás en vez de desaparecer de golpe y dejar a la vista la línea que estaba tapando.
Aparece **solo si hay un texto suyo**: en el plano 3 el rótulo va arriba y abajo no se tapa nada.

La banda es **opaca y de canto recto**, y las dos cosas costaron un intento:

- **Un velo traslúcido no sirve**, por mucho que se suba. El velo es `slate-900` y el texto de la
  aplicación también, así que al ponerlo el texto **no se oscurece**: solo se oscurece el blanco
  que lo rodea. A 0,98 «Mis búsquedas» seguía leyéndose debajo del rótulo.
- **Un degradado tampoco.** El canto difuso caía a media altura de «Publicar una búsqueda» y
  dejaba el titular medio tapado, que se ve como un fallo de render, no como un recurso.

Y para que el canto recto no parta ninguna línea, **la cámara encuadra el motivo centrado en lo que
la banda deja libre**, no en el lienzo entero. Así la banda se come el borde de arriba de la
pantalla —la barra superior y la miga de pan, que no son el plano— y el titular que viene justo
debajo baja entero a la zona limpia.

**En el plano 5 la banda va arriba**, aunque el rótulo de cada mitad viva debajo de su pantalla en
el plano general. Con la cámara dentro de una mitad, una banda abajo caería justo sobre la fila de
botones de la tarjeta de Adrián, que es lo que ese plano tiene que enseñar. Arriba tapa la línea de
cabecera, que ya se ha visto un segundo antes. El rótulo cambia de sitio mientras está invisible,
así que nunca se le ve cruzar el lienzo, y la etiqueta de quién es quién se va con el acercamiento:
con una sola pantalla a la vista ya no dice nada.

## Qué cuenta real hay detrás de cada plano

Todo sale de las cuentas de prueba de `docs/estado.md` (contraseña `formalink123`).

| Plano | Cuenta | Pantalla | Por qué esa y no otra |
|---|---|---|---|
| 2 | `admin@nebulasec-academy.test` | `/busquedas/nueva` | Se rellena **sin enviarlo**: el plano no publica nada, y el título que se escribe es el de la búsqueda que NébulaSec ya tiene publicada, que es justo la del plano 3 |
| 3 | `admin@nebulasec-academy.test` | `/busquedas/busqueda-nebulasec-pentesting` | **Es el único 100 % del seed con retrato**: Lucía Fernández tiene las tres habilidades que exige esa búsqueda (Pentesting web, Hacking ético, Linux) |
| 4 | `admin@nebulasec-academy.test` | `/?sector=…`, los cuatro | El desplegable de sector de la barra superior filtra el feed de verdad (`?sector=`) |
| 5 izq. | `adrian.font@correo-demo.test` | `/busquedas/busqueda-datamind-ml` | La pareja de `tests/flujo-principal.spec.ts`: el único formador del seed que no se había postulado y que encaja de verdad (67 %) |
| 5 der. | `contacto@datamind-academy.test` | la misma búsqueda, vista por quien la publicó | Acepta la postulación que acaba de llegar |

**El encuadre de la mitad derecha no es decorativo**: en esa lista, encima de Adrián está Iván y
debajo Noa, y ninguno de los dos tiene retrato. La captura se alinea con el borde inferior de la
ficha de Adrián, así que Noa se queda fuera y de Iván solo entra el pie de su tarjeta, sin nombre
ni avatar.

Y desde que la cámara entra en esa mitad, el encuadre tiene que llevar además la **tarjeta entera,
con su fila de botones y sin cortar ninguna línea**: a 36 px una línea partida por el borde se lee
como un fallo. La tarjeta mide 330 px y el recorte 486, así que entra con 20 px de aire abajo y el
resto arriba. `capturar.ts` lo mide en el DOM y **se niega a capturar** si deja de caber, en vez de
sacar un vídeo con la tarjeta cortada.

Las dos mitades miden **864×486**, que es 16:9 exacto: con la cámara dentro de una mitad, esa mitad
llena el lienzo sin que sobre ni falte nada por ningún lado. Con el 864×500 de antes quedaba una
franja de fondo o había que recortar la imagen.

**Al aceptar cambian dos cosas a la vez en esa mitad**, y las dos se ven en el vídeo: aparece la
etiqueta **«Aceptada»** junto al sector, y la fila de botones pasa de «Descartar» + «Aceptar» a
«Deshacer». No hace falta fiarse del pulso verde para entender que ha pasado algo.

## Cómo se graba y se renderiza

Con un comando:

```bash
npx tsx anuncio/scripts/anuncio.ts                 # de la aplicación al MP4
npx tsx anuncio/scripts/anuncio.ts --sin-capturar  # solo render y montaje
npx tsx anuncio/scripts/anuncio.ts --vista-previa  # el MP4 a 960×540
```

Por dentro no se graba vídeo de pantalla. Son tres pasos, y el único que necesita base de datos es
el primero:

1. **Capturar** (`scripts/capturar.ts`): Playwright entra con las cuentas de prueba contra el
   servidor de producción, con un viewport de **1200 px** —el ancho exacto de la pantalla del
   portátil del vídeo, para colocar las capturas a escala 1:1 y que el texto no se reescale nunca—
   y **al doble de densidad** (el PNG sale a 2400×1500). Lo segundo lo pide la cámara: se acerca
   hasta 2,3, así que un píxel de una captura a densidad 1 acabaría estirado a 2,3 píxeles de vídeo
   y el texto salía interpolado. A densidad 2 hay píxel de verdad para ese acercamiento. El
   escenario coloca la imagen a su tamaño CSS, así que a nivel 1 se ve exactamente igual. Guarda
   **un PNG por estado**: uno por tecla escrita, uno por habilidad marcada, uno por
   sector, y el antes y el después de postularse y de aceptar. De paso anota en
   `capturas/planos.json` la **geometría real** de cada objetivo, medida en el DOM, que es lo que
   luego hace que el cursor del vídeo apunte exactamente a la casilla de verdad.
2. **Renderizar** (`scripts/renderizar.ts`): una página propia de 1920×1080 (`escenario/`) que,
   dado un número de fotograma, compone el estado exacto de ese fotograma. Es una **función pura
   del número de fotograma**: sin animaciones CSS ni temporizadores, así que el mismo fotograma
   sale idéntico siempre y el vídeo entero se puede volver a montar con un comando.
3. **Montar** (`scripts/montar.ts`): ffmpeg junta los 900 PNG en `salida/anuncio.mp4`, H.264 en
   `yuv420p`, 30 fps, `crf 18`, **sin pista de audio** (`-an`). Lo de la pista no es un olvido: la
   música se añade fuera, y un MP4 con una pista vacía obligaría a borrarla primero. Antes de
   llamar a ffmpeg cuenta los PNG y se niega si no son 900, porque un vídeo al que le faltan 30
   fotogramas sale igual de bien y corta el cierre.

`anuncio.ts` los encadena y, entre el 1 y el 2, **devuelve la base de datos al seed y lo comprueba**
(`restaurar.ts` y `comprobar-datos.ts`). Con `--sin-capturar` salta los tres primeros, que es el
caso de la mayoría de las veces: cambiar un tiempo o un nivel de cámara y volver a montar. Termina
regenerando la hoja de contactos.

**La vista previa** (`--vista-previa`) es el mismo render a la mitad de resolución, 960×540: el
lienzo sigue midiendo 1920×1080 y lo que cambia es la densidad con la que Chromium lo rasteriza,
así que los encuadres, los textos y los tiempos son exactamente los del vídeo final. Tarda un
minuto en vez de diez. Sirve para revisar el montaje, no para publicarla.

**La hoja de contactos** (`scripts/hoja-de-contactos.ts`) junta dieciséis fotogramas clave en una
sola imagen, calculados a partir de `tiempos.ts` en vez de a números sueltos, así que siguen
cayendo donde tienen que caer aunque se ajuste el ritmo. Los planos que se acercan salen dos veces,
en plano general y ya encuadrados: es lo único que deja comprobar de un vistazo si la aplicación se
lee o no.

Las capturas **se comitean** (`anuncio/capturas/`, unos 9 MB a densidad 2): así se puede volver a renderizar el
vídeo sin levantar la base de datos ni el servidor, que es lo que hace falta la mayoría de las
veces: cambiar un tiempo y volver a montar.

### Una concesión conocida del plano 2

El formulario no cabe en una pantalla de 750 px, así que ese plano se captura **de página entera**
y el escenario se desplaza por la imagen. En la aplicación la barra superior es `sticky` y se
queda arriba; aquí, al desplazar la imagen, se va con el resto. Es el único sitio donde el vídeo
no se comporta igual que la pantalla real, y no cambia nada de lo que la aplicación sabe hacer.

## Los datos

El recorrido **escribe**: abrir la lista de postulaciones las marca como vistas, y el plano 5 crea
una postulación y la acepta. Por eso, al terminar cada grabación:

```bash
npx tsx anuncio/scripts/restaurar.ts        # borra lo que deja la grabación y repasa el seed
npx tsx anuncio/scripts/comprobar-datos.ts  # y comprueba que no queda rastro
```

`restaurar.ts` **no usa `prisma migrate reset`**: no hace falta destruir la base de datos para
esto. Borra por prefijo de id lo que la aplicación creó (el seed pone los suyos a mano) y vuelve a
pasar el seed, que además devuelve a su sitio el estado de las filas que sí son suyas.

`comprobar-datos.ts` compara contra `anuncio/datos-del-seed.json`: el recuento de las 26 tablas y,
en las que tienen id estable, fila a fila con su estado. Deja fuera las marcas de tiempo (cambian
en cada seed) y las tablas `session` y `verification`, donde el seed no escribe nada y cualquier
inicio de sesión —también el del navegador de quien trabaja aquí— deja filas.

**26 y no 29.** La base de datos tiene 29 tablas en el esquema `public`: los **28 modelos** de
`prisma/schema.prisma` más `_prisma_migrations`, que es el registro de migraciones de Prisma y no
guarda nada del producto. De esas 29, la comprobación excluye tres —`_prisma_migrations`, `session`
y `verification`— y compara las **26 que sí tienen datos del seed**. No falta ninguna tabla: son
tres maneras de contar lo mismo. (`docs/estado.md` dice «29 tablas» del modelo de datos, que son
los 28 modelos contando también la tabla de migraciones.)

## La excepción tipográfica, solo de aquí

La escala de `docs/guia-visual.md` llega a `text-3xl` (30 px) y está pensada para una pantalla de
uso vista de cerca. Un vídeo proyectado se ve de mucho más lejos, así que el anuncio usa **cuatro
tamaños cerrados**, y ninguno más:

| Para qué | Familia y peso | Tamaño |
|---|---|---|
| Frase del plano 1, y solo del plano 1 | `font-display` (Manrope) 700 | **196 px** / 204 |
| Rótulo y logotipo del cierre | `font-display` (Manrope) 700 | **120 px** / 128 |
| Subrótulo y frase de cierre | `font-sans` (Inter) 600 | **64 px** / 72 |
| Micro-etiqueta (nombre de sector, quién es quién en la pantalla doble) | `font-mono` (JetBrains Mono) 500, versales | **36 px** / 40 |

Los 196 px del plano 1 no son un número elegido a ojo: es el tamaño al que la frase más larga
(«El formador exacto.») mide **1 717 px medidos en Manrope 700**, y deja 101 px de margen a cada
lado de los 1 920. Uno más y empieza a tocar el borde; uno menos y el plano deja de llenarse. Las
otras dos salen más cortas, como corresponde a tres cortes centrados: la que manda el tamaño es la
larga, y ninguna parte de línea.

Es una excepción **de `anuncio/` y de nada más**: no cambia ninguna regla de la aplicación y
`docs/guia-visual.md` no se toca. El motivo es el mismo que el de la decisión 15 de la guía (el H1
a `sm:text-3xl` en la bienvenida): aquí no hay ninguna interfaz con la que competir por el
protagonismo, porque el rótulo **es** la pantalla.

Todo lo demás sale de la guía sin inventar nada: los degradados son de `brand-600`/`brand-700`/
`brand-800`, los cuatro colores de sector sobre `slate-800`, el bisel del portátil hereda el radio
de `Tarjeta`, la banda es `slate-900` y el verde solo significa lo que ya significa en la
aplicación. Los tres fondos del plano 1 son el verde de marca, el verde oscuro y el granate de
Ciberseguridad, que es **el sector de los dos planos siguientes**: el tercer corte entrega el color
en el que sigue el anuncio en vez de estrenar uno por decorar.
