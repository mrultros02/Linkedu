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

| # | Fotogramas | Segundos | Qué se ve | Rótulo |
|---|---|---|---|---|
| 1 | 0-150 | 0-5 | Tres cortes secos sobre degradado verde de marca | «Una red.» · «Un sector.» · «El formador exacto.» |
| 2 | 150-330 | 5-11 | NébulaSec rellena el formulario real de `/busquedas/nueva`: el título letra a letra, los detalles, la modalidad y las tres habilidades **marcadas una a una** | «La empresa publica lo que busca.» |
| 3 | 330-450 | 11-15 | La misma búsqueda, en el portátil: **Lucía Fernández encaja al 100 %** | «No es suerte. Es encaje.» |
| 4 | 450-630 | 15-21 | El cursor cambia el desplegable de sector y el fondo que rodea al portátil pasa por **los cuatro colores de sector** | «Un color para cada sector.» + el nombre del sector |
| 5 | 630-810 | 21-27 | Pantalla doble: **Adrián se postula** (izquierda) y **DataMind lo acepta** (derecha) | «Se postula.» / «Lo acepta.» |
| 6 | 810-900 | 27-30 | Plano general, logotipo y frase | «Encuentra al formador exacto de tu sector.» |

Los tiempos de arriba son los aprobados, pero **el único sitio donde mandan de verdad** es
`anuncio/escenario/tiempos.ts`: ahí está cada corte, cada fundido y cada salto del cursor, en
fotogramas, para poder ajustarlos al ritmo de la música sin tocar nada más.

Los textos del plano 1 y la frase de cierre son firmes. La frase de cierre es **el titular ya
aprobado de la bienvenida** (`docs/landing.md`, decisión 6): el anuncio no estrena mensaje.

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

## Cómo se graba y se renderiza

No se graba vídeo de pantalla. Son tres pasos, y el único que necesita base de datos es el primero:

1. **Capturar** (`scripts/capturar.ts`): Playwright entra con las cuentas de prueba contra el
   servidor de producción, con un viewport de **1200 px** —el ancho exacto de la pantalla del
   portátil del vídeo, para colocar las capturas a escala 1:1 y que el texto no se reescale nunca—
   y guarda **un PNG por estado**: uno por tecla escrita, uno por habilidad marcada, uno por
   sector, y el antes y el después de postularse y de aceptar. De paso anota en
   `capturas/planos.json` la **geometría real** de cada objetivo, medida en el DOM, que es lo que
   luego hace que el cursor del vídeo apunte exactamente a la casilla de verdad.
2. **Renderizar** (`scripts/renderizar.ts`): una página propia de 1920×1080 (`escenario/`) que,
   dado un número de fotograma, compone el estado exacto de ese fotograma. Es una **función pura
   del número de fotograma**: sin animaciones CSS ni temporizadores, así que el mismo fotograma
   sale idéntico siempre y el vídeo entero se puede volver a montar con un comando.
3. **Montar** (`scripts/montar.ts`): ffmpeg junta los 900 PNG en `salida/anuncio.mp4`, H.264,
   30 fps, **sin audio**.

Las capturas **se comitean** (`anuncio/capturas/`, unos 4 MB): así se puede volver a renderizar el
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

## La excepción tipográfica, solo de aquí

La escala de `docs/guia-visual.md` llega a `text-3xl` (30 px) y está pensada para una pantalla de
uso vista de cerca. Un vídeo proyectado se ve de mucho más lejos, así que el anuncio usa **tres
tamaños cerrados**, y ninguno más:

| Para qué | Familia y peso | Tamaño |
|---|---|---|
| Rótulo | `font-display` (Manrope) 700 | **120 px** / 128 |
| Subrótulo y frase de cierre | `font-sans` (Inter) 600 | **64 px** / 72 |
| Micro-etiqueta (nombre de sector, quién es quién en la pantalla doble) | `font-mono` (JetBrains Mono) 500, versales | **36 px** / 40 |

Es una excepción **de `anuncio/` y de nada más**: no cambia ninguna regla de la aplicación y
`docs/guia-visual.md` no se toca. El motivo es el mismo que el de la decisión 15 de la guía (el H1
a `sm:text-3xl` en la bienvenida): aquí no hay ninguna interfaz con la que competir por el
protagonismo, porque el rótulo **es** la pantalla.

Todo lo demás sale de la guía sin inventar nada: los degradados son de `brand-700`/`brand-800`, los
cuatro colores de sector sobre `slate-900`, el bisel del portátil hereda el radio de `Tarjeta`, y
el verde solo significa lo que ya significa en la aplicación.
