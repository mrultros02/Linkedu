# Estado del proyecto

Última actualización: 2026-11-26

Este archivo dice **dónde está el trabajo**. Las decisiones de producto están en `docs/producto.md` y las técnicas en `docs/decisiones-tecnicas.md`. Ambos están al día; leer los dos antes de tocar nada.

Todo está comiteado en `master`. Nada a medias en el árbol de trabajo.

## Arrancar

```bash
npm install            # solo la primera vez
npm run db:up          # PostgreSQL 18 en Docker, puerto 5433 (el 5432 lo usa otro proyecto)
npm run dev            # http://localhost:3000
```

Si la base de datos está vacía: `npm run db:migrate` y `npm run db:seed`.

| Comando | Para qué |
|---|---|
| `npx tsc --noEmit` · `npm run lint` | tipos y linter |
| `npm test` | 137 pruebas unitarias |
| `npm run test:e2e` | 109 pruebas de navegador |
| `npm run db:seed` · `npm run db:reset` | recargar o vaciar los datos iniciales |

**Pasar las cuatro cosas antes de cada commit**, incluidas las de navegador: romper una prueba de navegador sin darse cuenta ya ha pasado dos veces.

## Cuentas de prueba

Contraseña para todas: **`formalink123`**

| Correo | Tipo |
|---|---|
| `admin@nebulasec-academy.test` | empresa verificada y **premium** (ve la lista de visitas a su perfil) |
| `mateo.herrera@correo-demo.test` | profesional **sin ninguna visita**: el estado vacío de `/visitas` |
| `lucia.fernandez@correo-demo.test` | profesional **con visitas**: ve la lista, y es gratuita |
| `hola@cloudforge-training.test` | empresa verificada, plan gratuito (el límite de 15 conversaciones y el reclamo de premium en `/visitas`) |

**El premium es solo de empresa** (`docs/producto.md`, decidido el 2026-11-19): un profesional no tiene plan de pago y ve la lista de visitas siempre. Los dos profesionales de arriba son gratuitos.

También hay **modo invitado**: en `/entrar`, "Entrar como invitado".

Datos iniciales: 16 usuarios (4 empresas con logotipo, una sin verificar y una premium a propósito, y 12 profesionales gratuitos, 3 por sector, 7 de ellos con retrato), 26 habilidades, 20 publicaciones de los 4 tipos, 5 búsquedas, 9 postulaciones, 4 conversaciones, 10 visitas de perfil. Todo ficticio, con dominios `.test`.

## Hecho

- **Proyecto base**: Next 16.4.6, React 19.3.1, TypeScript 6.0.3, Tailwind 4.3.5, Prisma 7.10.1, PostgreSQL 18.6 en Docker. Versiones fijas a propósito; ver `docs/decisiones-tecnicas.md` antes de actualizar nada.
- **Cuentas** con Better Auth: registro de profesional y de empresa, inicio de sesión, confirmación de correo (el enlace se imprime en la consola del servidor) y verificación de empresa por dominio.
- **Modelo de datos completo** (28 tablas) y datos iniciales idempotentes. (En la base de datos hay 29 tablas en `public`: esas 28 más `_prisma_migrations`, que es el registro de migraciones de Prisma y no guarda nada del producto.)
- **Guía visual aplicada**: tokens en `globals.css`, tres fuentes y componentes base. **Toda la interfaz trata de tú**, también a las empresas (sección 1 de la guía, con el `grep` que lo comprueba). Incluye el ajuste de **profundidad y jerarquía** (decisión 12 de la guía): escala de sombra propia, niveles de superficie, jerarquía de títulos cerrada y espaciado de dos niveles. Una persona se ve redonda y una empresa cuadrada. En el feed, la **franja verde** dice que lo publica una empresa y el **fondo verde** que esa búsqueda encaja contigo (umbral del 50 %, `ENCAJE_DESTACADO`); por debajo, tarjeta normal, nunca roja ni ámbar.
- **Armazón**: sin sesión la primera pantalla es la **bienvenida** en `/` (antes era `/entrar`); modo invitado por cookie; buscador global con desplegable de sector que viaja en la URL (`?sector=`) y filtra feed y búsqueda a la vez.
- **Portada**: feed social en **dos columnas** con los 4 tipos de publicación mezclados, orden mixto, compositor (solo texto), me gusta y comentarios. La tarjeta de una búsqueda abierta enseña el título de lo que se busca y lleva a su pantalla. A la derecha, mi perfil (con enlace y botón "Ver mi perfil") y debajo las sugerencias, también para cuentas de empresa. Una columna con barra inferior en móvil.
- **Vista de perfil** de profesional y de empresa, enlazada desde el feed y las sugerencias.
- **Encaje y orden del feed** como funciones puras con pruebas: mismo cálculo para el feed y para la búsqueda, para que no puedan contradecirse.
- **Edición de perfil** (`/editar-perfil`), con los campos principales: profesional (titular, resumen, sector, ubicación, disponibilidad, **quién puede ver el perfil** y habilidades con nivel) y empresa (nombre, descripción, web y sectores). Se llega desde la tarjeta de la portada y desde el propio perfil.
- **Resumen en la tarjeta de empresa**: visitas recibidas y postulaciones pendientes, cada una a un toque de su pantalla.
- **Postulaciones de la empresa** (`/busquedas`): mis búsquedas publicadas con cuántas personas se han postulado a cada una, y la lista de cada una **ordenada por encaje**, con qué coincide y qué falta, y botón para escribirle. Abrir la lista marca las postulaciones como vistas, y desde ahí se **acepta o se descarta** (con deshacer).
- **Quién ha visto tu perfil** (`/visitas`): **cualquier profesional** ve la lista de quién ha entrado y cuándo, gratis; una **empresa** la ve solo con premium y, si es gratuita, ve el número y qué gana con premium. Se llega desde el recuento de la tarjeta de la portada.
- **Pantalla de una búsqueda** (`/busquedas/[id]`): la empresa que la publicó ve sus postulaciones; cualquier otra persona, la búsqueda con su encaje y el botón de postularse. Cada búsqueda abierta del perfil de empresa lleva ahí.
- **Mis postulaciones** (`/mis-postulaciones`): el profesional ve en qué estado está cada una (enviada, vista, aceptada o descartada), con su encaje de hoy. El estado sale también en la propia búsqueda del feed.
- **Mensajería** (`/mensajes`): conversaciones uno a uno con la tabla completa de permisos, límite mensual de 15/100 conversaciones nuevas, mensajes sin leer en la barra superior y botón "Escribir" en los perfiles y en los resultados de la búsqueda. Sin tiempo real: el hilo se refresca solo cada 5 segundos.
- **Publicar y cerrar una búsqueda** (`/busquedas/nueva`): la empresa publica título, texto, modalidad y de 1 a 8 habilidades de su sector, y la búsqueda aparece a la vez en `/busquedas`, en su perfil y en la portada de los formadores de ese sector con su encaje. Se crea en una transacción junto a su fila de `Publicacion`, porque **el feed solo lee la tabla de publicaciones**: sin esa segunda fila la búsqueda existiría pero no saldría en la portada de nadie. Cerrarla va detrás de un desplegable que avisa y **no se puede reabrir**; una cerrada no admite postulaciones (comprobado en el servidor), pierde el fondo verde y desaparece de las sugerencias y del perfil.
- **Página de bienvenida** (`/`, sin sesión): quien llega sin cuenta y sin modo invitado ve una pantalla propia en vez de `/entrar` — cabecera con "Entrar", "Crear cuenta" y "Entrar como invitado"; titular y dos accesos a `/registro?tipo=`; cómo funciona por lado; tres diferenciadores que reutilizan `IndicadorEncaje`, `DistintivoVerificado` y `EtiquetaSector`; **tres capturas reales de la aplicación** tomadas a 390px con las cuentas de prueba (`public/landing/`); la tabla de precios de 14 filas en tres bloques; y el pie con cuatro enlaces — desde el 2026-11-26, "Privacidad" lleva a un aviso real (`/legal/privacidad`, ver `docs/despliegue.md`) y los otros tres siguen en `/legal/pendiente`. Todo lo decidido y lo construido está en `docs/landing.md`.
  - **La portada vive ahora en `src/app/(inicio)/`, fuera del grupo `(app)`**: es la única pantalla alcanzable sin sesión, y la bienvenida lleva **cabecera propia**, sin `BarraSuperior` ni `BarraInferior`, una de las **cuatro excepciones aprobadas** a la guía visual (decisión 15 de `docs/guia-visual.md`; las otras tres son los dos primarios del mismo peso, el H1 a `sm:text-3xl` y el subtítulo a `text-base sm:text-lg`). El armazón común (las dos consultas de la barra más `BarraSuperior`) se extrajo a `ArmazonApp`, que usan los dos layouts. `(app)/layout.tsx` sigue redirigiendo al anónimo a `/entrar` para **todas** las demás rutas.
  - `obtenerUsuario` está envuelta en `cache` de React: el layout y la página de `(inicio)` llaman los dos a `obtenerVisitante` en la misma petición.
  - `/registro` lee `?tipo=empresa` y `?tipo=profesional` y preselecciona la pestaña; cualquier otro valor se queda en `PROFESIONAL`, sin aviso.
  - **El premium de la tabla se sostiene hoy sobre dos diferencias**, no tres: la lista de visitas y las 100 conversaciones. La exportación a CSV está decidida pero **no construida**, así que no se nombra. Cuando exista son dos ediciones de texto: una fila más y "dos cosas" → "tres cosas" en el aviso.
- **Búsqueda con encaje** (`/buscar`), en dos pestañas: **Formadores** por sector, texto y habilidades, ordenados por encaje y con filtro de encaje mínimo; y **Empresas** por sector, con filtro de verificadas y su número de búsquedas abiertas. Los filtros viven en la URL, respeta la visibilidad de cada perfil y explica cada porcentaje ("encaja al 67 %, le falta Terraform").

## Flujo principal: dónde está

1. ✅ La empresa entra y ve el feed de su sector
2. ✅ Busca un formador por sector y habilidades
3. ✅ Abre su perfil y le escribe
4. ✅ El formador ve la búsqueda publicada y se postula
5. ✅ La empresa ve la postulación, ordenada por encaje

**El flujo principal funciona entero y hay una prueba de navegador que lo recorre de principio a fin** (`tests/flujo-principal.spec.ts`), con las cuentas de prueba. Va con **DataMind Academy** y **Adrián Font**: es la única pareja del seed en la que el formador no se ha postulado todavía y encaja de verdad (67 %). Si se cambian los datos iniciales, esa prueba es lo primero que hay que revisar.

## Lo que queda, en orden

**Todo lo que `docs/producto.md` marca como "no se recorta" está hecho y probado de punta a punta.** Lo que queda, en el orden decidido el 2026-11-19:

1. **Exportar a CSV las postulaciones de una búsqueda** (premium de empresa): decidido el 2026-11-19 como la única función premium adicional, **sin construir todavía**. Por eso **está fuera de la tabla de precios** de la bienvenida, que hoy enseña dos diferencias de premium en vez de tres (`docs/landing.md`).
2. **Alianzas editables**: que una empresa proponga una alianza a otra y la otra la acepte o la rechace. Hoy las alianzas se ven en los dos perfiles, pero vienen todas de los datos iniciales. El modelo ya está entero (`Alianza`, con los tres estados, par ordenado y quién la propuso), así que es trabajo de pantalla y acciones, no de datos: en forma, lo mismo que aceptar y descartar una postulación.

Lo demás que aparece abajo son **límites conocidos y aceptados**, no tareas pendientes de la primera versión.

## Revisado de punta a punta (2026-11-18)

Repaso final de textos, enlaces, pantallas vacías y consola, leyendo el código y recorriendo la aplicación con las cuentas de prueba:

- **Cero errores y avisos de consola** en ~35 pantallas con 6 tipos de cuenta (incluido el invitado).
- **Los 32 enlaces internos que se pintan resuelven**, también los dinámicos; ninguna ancla huérfana.
- **Textos**: sin mezclas de inglés y sin el mismo concepto con dos nombres. El trato de "vosotros" que quedaba en el registro y en la edición de empresa está unificado a tú.
- **Estados vacíos**: todos los alcanzables dicen qué pasa y qué hacer después.

Quedó sin tocar, por decisión: que los bloques opcionales de un perfil (cursos, alianzas, habilidades, certificaciones) desaparezcan en vez de anunciar que están vacíos.

## A medias o pendiente de decidir

- **Las tres capturas de la bienvenida envejecen con el seed**: son imágenes de `public/landing/`, no se generan solas. Si cambian los datos iniciales, los textos de la interfaz o la guía visual, hay que repetirlas. Se toman a **390px de viewport** y **contra `npm run build` + `npm run start`**, nunca contra `npm run dev`: el indicador de desarrollo de Next vive en un shadow root y se cuela encima de la barra inferior. La prueba de navegador comprueba que cargan, no que sigan contando lo mismo.
- **El esqueleto del feed parpadea al entrar sin sesión**: `(inicio)/loading.tsx` es la frontera de Suspense de `/` para todos los visitantes, así que un anónimo puede ver un instante el esqueleto de dos columnas antes de la bienvenida. La bienvenida solo espera a la lectura de sesión, así que dura muy poco; no se arregló porque `loading.tsx` no puede saber quién mira.
- **Tope de 200 por búsqueda**, en las dos pestañas: el encaje (formadores) y el número de búsquedas abiertas (empresas) se calculan en memoria porque no están guardados, así que la consulta tiene techo. Con 12 profesionales y 4 empresas no se roza y, si se rozara, la pantalla lo avisa. Para crecer de verdad haría falta un índice `(visibilidad, sectorId)` en `perfiles_profesionales` y paginar en la base de datos.
- **Un estado vacío no se puede ver con los datos del seed**: el perfil de una empresa sin búsquedas abiertas (las cuatro tienen alguna); se comprueba a mano cerrando una y devolviéndola a su sitio. El de `/busquedas` sin búsquedas tampoco sale del seed, pero ahora se alcanza con una cuenta de empresa nueva y ya ofrece por dónde publicar. El tercero, `/visitas` sin visitas, **ya es alcanzable** desde la cuenta de Mateo y tiene prueba de navegador, desde que el profesional no necesita premium para ver su lista. Es código que nadie ve funcionar y que ninguna prueba cubre; el tercero se comprobó a mano, cerrando una búsqueda y devolviéndola a su sitio.
- **Bloques opcionales que desaparecen en vez de decir que están vacíos**: cursos y alianzas en el perfil de empresa, habilidades, certificaciones y cursos en el de profesional. Señalado en la revisión final y dejado así a propósito: son bloques secundarios, no lo que la persona fue a buscar.
- **Imágenes de los datos iniciales**: las 4 empresas tienen logotipo (SVG a mano) y **7 de los 12 profesionales tienen retrato**, todo en `public/seed/`, con su descripción escrita a mano en `src/lib/retratos.ts`. **Los otros 5 siguen con iniciales** (Iván, Noa, Carla, Elena y Hugo): faltan sus retratos. Las iniciales teñidas con el color del sector cumplen mientras tanto, y son lo que ve cualquier cuenta nueva. La imagen se lee siempre de donde vive —`Empresa.logo` o `PerfilProfesional.foto`—, **nunca de `User.image`**, que el registro no rellena.
- **El retrato se describe cada vez que aparece**: en un feed con varias publicaciones de la misma persona, un lector de pantalla repite su descripción. La alternativa —describirlo solo en el perfil y dejarlo decorativo en las listas— está anotada en `docs/decisiones-tecnicas.md`, sin aplicar.
- **Imágenes en publicaciones**: el campo `imagenTextoAlternativo` existe y está sin usar, porque ninguna publicación del seed tiene imagen. Si se añaden, cada una necesita su **descripción escrita a mano**; sin ella la imagen no se muestra.
- **Edición avanzada de perfiles**: certificaciones, cursos impartidos y creados, alianzas y búsquedas publicadas se ven pero no se editan (`docs/producto.md`, recorte 4). Publicar una búsqueda nueva tampoco: las cinco vienen de los datos iniciales.
- **Una búsqueda cerrada no se puede reabrir**: es a propósito (`docs/producto.md`), pero significa que un cierre por error no tiene arreglo desde la interfaz. El desplegable con el aviso es lo que lo sostiene.
- **Editar una búsqueda publicada no existe**: se publica y se cierra, nada más (recorte 4 de `docs/producto.md`).
- **El tope de 8 habilidades no se puede ver en el navegador**: el sector con más habilidades del seed tiene 7, así que no hay dónde marcar la novena. Cubierto en pruebas unitarias.
- **Aceptar no hace nada más**: no abre la conversación ni cierra la búsqueda. Son pasos aparte que decide la empresa (`docs/producto.md`). Tampoco hay aviso al profesional: lo ve al entrar, no le llega nada.
- **Postulaciones sin paginar**: se traen hasta 100 de cada búsqueda, y las búsquedas de una empresa, todas. De sobra con los datos iniciales.
- **Mensajería sin "ver mensajes antiguos"**: un hilo trae los 100 últimos mensajes y una lista, 50 conversaciones. De sobra con los datos iniciales.
- **Seguir entre empresas**: una empresa ve "Empresas de tu sector" en las sugerencias, pero sin botón: `seguirEmpresa` es solo para profesionales y no hay acción equivalente entre empresas. La tabla `seguimientos_entre_empresas` ya existe.
- **Sugerencias para el invitado**: la columna derecha se oculta. Se eligió por simplicidad; se puede cambiar a una invitación.
- **Comentarios del feed**: se muestran los 2 más recientes, sin "ver todos".
- **La modalidad ya no es del formador**: vive en los cursos de empresa y en las búsquedas publicadas (migración `20261118120000`). El perfil ya no la muestra ni la pide.
- **Sub-listados del perfil** (habilidades, certificaciones, cursos, alianzas): acotados a 30 en la consulta, sin paginación en pantalla. Suficiente con los datos iniciales.
- **`npm audit`** avisa de 16 vulnerabilidades altas que son una sola, en herramientas de desarrollo, y cuyo arreglo propuesto es bajar de versión. Aceptado y anotado; no aplicar `npm audit fix --force`.
- **Antes de cualquier despliegue**: eliminar las cuentas de prueba. El seed se niega a ejecutarse si `NODE_ENV` es `production`.

## Si falta tiempo

Orden de recortes en `docs/producto.md`, sección "Si falta tiempo". El feed con sus 4 tipos, el modo invitado y el flujo principal **no se recortan**.
