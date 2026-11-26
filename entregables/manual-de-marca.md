# Manual de marca — LinkEdu

**Autor:** [AUTOR]
**Fecha:** [FECHA]
**Alcance:** la aplicación, la página de bienvenida y el anuncio de 30 segundos

Este manual describe **lo que existe hoy**. Donde falta una pieza de marca, lo dice y la marca como
pendiente; no la inventa. Si vas a aplicar la marca en un soporte nuevo, lo que no esté aquí se
pregunta.

---

## 1. Concepto y valores

### 1.1 Qué es LinkEdu

LinkEdu es la red social profesional de las empresas de formación y de los formadores y creadores de
contenido de su sector.

**A quién le habla:** a dos públicos del mismo peso, nunca uno por delante del otro.

- Empresas de formación que buscan a quien imparte o crea contenido de su especialidad.
- Formadores, instructores y creadores de contenido —autores de cursos, materiales, laboratorios y
  exámenes— de esa misma especialidad.

**Qué promete:** el encaje explicado y el sector como eje. No el volumen de perfiles. LinkEdu no
compite enseñando «más candidatos» ni «más empresas»: compite enseñando el porcentaje exacto de
coincidencia, habilidad por habilidad, dentro del sector de cada cual. Donde un mercado laboral
masivo ofrece un mar de perfiles, LinkEdu ofrece el que encaja.

Para una presentación oral, en diez segundos:

> LinkEdu conecta a cada empresa de formación con los formadores de su propio sector, y te dice
> exactamente cuánto encajas antes de escribir el primer mensaje.

### 1.2 Personalidad

Cinco adjetivos, fijados al definir la identidad visual: **confiable, nítida, experta, cercana —no
fría— y ordenada**.

### 1.3 Los seis valores

Cada valor nace de algo que el producto ya hace, no de un adjetivo suelto. La prueba es verificable
abriendo la aplicación.

**1. Se explica, no se adivina.**
El encaje nunca es un número sin más: dice en qué coincides y qué te falta, habilidad por habilidad.
*Prueba:* «encajas al 67 %, te falta Terraform» — nunca solo «67 %».

**2. Nunca cierra una puerta.**
El encaje ordena y orienta, pero no decide por nadie: puedes postularte aunque encajes poco, y la
empresa te ve igual.
*Prueba:* el encaje «no es una regla: no impide postularse ni contactar».

**3. La confianza se gana, no se compra.**
El distintivo de verificación sale de comprobar el dominio del correo contra la web de la empresa, y
se retira solo cuando deja de ser cierto. No hay forma de pagar por él.
*Prueba:* el distintivo se pierde si la empresa cambia su web y el dominio ya no coincide; vender la
verificación está descartado a propósito en el modelo de negocio.

**4. Dice la verdad también cuando no favorece.**
La bienvenida no usa testimonios, cifras de usuarios ni logos de clientes, y avisa con claridad de
lo que todavía no existe.
*Prueba:* el aviso bajo el precio — «Publicamos el precio antes de poder cobrarlo porque preferimos
que sepas de antemano qué será de pago el día que exista, en vez de que te lo encuentres luego».

**5. Nadie se queda esperando sin saber.**
Toda postulación tiene un estado visible, también cuando es malo, y en pantalla se dice «descartar»,
no «rechazar».
*Prueba:* «Saber que te han descartado es peor que no saberlo solo si no te lo dicen: sin estado, la
persona se queda esperando».

**6. Lo gratis no es una trampa.**
El plan gratuito no es una prueba y no caduca; el premium solo existe para empresas y no toca lo que
hace funcionar el producto.
*Prueba:* «El plan gratuito no es una prueba. No caduca, no recorta el feed ni la búsqueda»; «para
un formador o creador de contenido, LinkEdu es gratis entero».

Los seis valores son la traducción a comportamiento de los cinco adjetivos de personalidad:
«confiable» se demuestra en los valores 3 y 4, «cercana» en el 2 y el 5, «nítida» y «ordenada» en
el 1.

---

## 2. Nombre y logotipo

### 2.1 El nombre

**LinkEdu.**

**Qué transmite:** «Link» dice vínculo, conexión entre personas y empresas; «Edu» sitúa ese vínculo
en el ámbito educativo y de la formación. Juntas nombran lo que el producto hace: conectar a quien
forma con quien contrata formación, dentro de un sector.

**Cómo se escribe siempre:** una sola palabra, sin espacio ni guion, con la **L** y la **E**
mayúsculas y el resto en minúscula — **LinkEdu**.

**Cómo no se escribe:** ~~linkedu~~, ~~LINKEDU~~, ~~Link Edu~~, ~~LinkEDU~~.

**En una frase:** «Regístrate en LinkEdu con el correo de tu empresa.»

`[PENDIENTE: dato]` — comprobación de marca registrada (OEPM y EUIPO) y de disponibilidad de
dominio. No se ha hecho. Antes de usar el nombre fuera de la documentación interna del proyecto hay
que verificar que no coincide con una marca registrada ni con una empresa conocida del sector de la
formación o del software.

### 2.2 El logotipo

Hoy LinkEdu **no tiene isotipo ni símbolo**: la marca es puramente tipográfica. Es la palabra
«LinkEdu» escrita en **Manrope, peso 700**, en **verde `brand-700` (#047857)** sobre fondo claro, o
en **blanco** sobre el fondo oscuro del cierre del anuncio. No existe ningún archivo de logotipo en
el proyecto: se pinta siempre como texto, con CSS, cada vez que aparece.

| Dónde aparece | Tratamiento | Tamaño |
|---|---|---|
| Barra superior, en toda pantalla de la aplicación | Manrope 700, verde `brand-700` | 18 px |
| Cabecera de la página de bienvenida | Manrope 700, verde `brand-700` | 18 px |
| Pie de la página de bienvenida | Manrope 700, verde `brand-700` | 18 px |
| Cierre del anuncio | Manrope 700, blanco, sobre fondo verde oscuro a `slate-900` | 120 px, en un lienzo de 1920 × 1080 |

En los tres usos de la aplicación el tratamiento es **idéntico letra por letra**: mismo peso, mismo
tamaño, mismo color. No hay versión «chica» ni «grande» dentro de la interfaz; la única variación es
la del anuncio, que es otro medio y otra escala.

**Tamaño mínimo.** No hay una cifra fijada como regla. El tamaño más pequeño que existe en
producción son los 18 px de la barra superior, que es además la situación más exigente porque
convive con el resto de elementos de la barra. Criterio práctico: **no bajar de 18 px en Manrope
700** en ninguna aplicación nueva, porque por debajo no hay ninguna comprobación de legibilidad
hecha.

**Espacio de respeto.** Tampoco está definido como regla. En la práctica, el logotipo vive siempre
dentro del contenedor estándar de página, con el relleno vertical de su propia barra: nunca pegado a
un borde. `[PENDIENTE: dato]` — una regla de espacio de respeto en múltiplos fijos (por ejemplo,
igual a la altura de la «x» de Manrope) para materiales fuera de la aplicación: papelería,
documentos impresos, redes.

**Versiones admitidas.**

- *Sobre blanco o fondo claro:* verde `brand-700`. Es la única versión que usa la aplicación, porque
  toda la interfaz es de fondo claro.
- *Sobre fondo oscuro:* blanco puro, no una variante de verde. Existe una sola vez, en el cierre del
  anuncio.

### 2.3 Lo que falta para completar la identidad

1. **Decidir si LinkEdu lleva símbolo** o se queda como marca puramente tipográfica. Hoy la
   respuesta de facto es la segunda, pero no está tomada como decisión.
2. **Fijar por escrito el tamaño mínimo y el espacio de respeto**, que hoy se infieren de la barra
   superior.
3. **Crear un favicon propio.** No existe: el navegador usa el que viene por defecto con el
   entorno de desarrollo. `[PENDIENTE: dato]`
4. **Documentar la versión en negativo como variante estable**, si van a hacer falta más superficies
   oscuras. Hoy el blanco del anuncio es un ajuste puntual para ese fotograma, no un activo
   reutilizable. `[PENDIENTE: dato]`
5. **Plantillas de redes sociales, papelería y firma de correo.** No existen. `[PENDIENTE: dato]`

---

## 3. Paleta

Todos los valores de esta sección se han comprobado contra el código: los hexadecimales de marca,
sector, estado y modo oscuro coinciden exactamente con la guía visual, sin ninguna discrepancia.

### 3.1 La regla central: el color es del sector

El color se reserva para el **sector**. Es el único elemento vivo de cada pantalla y el
diferenciador principal del producto. El verde de marca no decora: significa siempre una de estas
cinco cosas, nunca una sexta.

1. **Botón primario** — la acción principal de la pantalla.
2. **Distintivo de verificación** — la empresa confirmó un correo de su propio dominio.
3. **Indicador de encaje** — cuánto cumple un profesional lo que pide una búsqueda.
4. **Franja y fondo de tarjeta** — las dos señales del apartado 3.3.
5. **Chip de logro o certificación** — un logro destacado en el perfil.

Las cinco son la misma idea vista desde ángulos distintos: encajar, cumplir, lograr. Ninguna compite
con el color de sector, que es el único que identifica *de qué* trata algo.

### 3.2 Verde de marca

| Token | Hex | Uso | Contraste sobre blanco |
|---|---|---|---|
| `brand-50` | `#ECFDF5` | Fondos suaves: verificación, premium, tarjeta con encaje | — (no lleva texto) |
| `brand-600` | `#059669` | Hover de elementos grandes, iconos activos | 4,2:1 — **solo** en texto de 18 px o más, o en negrita, o como relleno |
| `brand-700` | `#047857` | Texto, iconos, botón primario, logotipo | **5,48:1** ✓ AA |
| `brand-800` | `#065F46` | Hover y estado activo del botón primario | **7,69:1** ✓ AA |

Cuándo usar cada tono: **700 es el verde de trabajo** (texto, iconos, botón en reposo, logotipo);
**800 solo aparece al interactuar**, nunca en reposo; **600 solo en elementos grandes**, porque su
contraste no llega al umbral de texto normal; **50 nunca lleva texto encima**, es solo fondo.

### 3.3 Las dos señales verdes de una tarjeta

No dicen lo mismo, y confundirlas vacía de sentido las dos.

| Señal | Qué dice | Cuándo aparece |
|---|---|---|
| **Franja a la izquierda**, verde `brand-600` de 4 px | «Esto lo publica una empresa» | Toda publicación de una cuenta de empresa, sea del tipo que sea. Las de personas no la llevan |
| **Fondo** `brand-50` | «Esta búsqueda encaja contigo» | Solo en una búsqueda abierta, solo si quien mira es un profesional con sesión y su encaje llega al **50 %** |

La franja es de **quién**; el fondo es de **cuánto**. El umbral vive en un único sitio del código,
junto al cálculo del encaje, para que ninguna pantalla destaque algo que otra no destaque.

**Nunca se usa rojo ni ámbar para marcar falta de encaje.** Por debajo del umbral la tarjeta se
queda normal: blanca, con su franja si la publica una empresa. El color marca la **presencia** de
encaje, jamás su falta — un feed teñido de advertencias no ayuda a nadie a postularse. Y el
porcentaje y la barra se ven siempre, con fondo verde o sin él, para que el color no sea nunca la
única señal.

### 3.4 Los cuatro colores de sector

Color e icono van **siempre juntos**, y siempre con el nombre del sector escrito.

| Sector | Texto e icono | Hex | Fondo | Hex | Icono | Contraste sobre blanco |
|---|---|---|---|---|---|---|
| Ciberseguridad | `sector-ciberseguridad-700` | `#9D174D` | `sector-ciberseguridad-50` | `#FFF1F2` | escudo | **7,89:1** ✓ |
| Cloud y DevOps | `sector-cloud-700` | `#0369A1` | `sector-cloud-50` | `#F0F9FF` | nube | **5,93:1** ✓ |
| Desarrollo de software | `sector-desarrollo-700` | `#C2410C` | `sector-desarrollo-50` | `#FFF7ED` | ángulos de código | **5,18:1** ✓ |
| Datos e IA | `sector-datosia-600` | `#7C3AED` | `sector-datosia-50` | `#F5F3FF` | nodos conectados | **5,70:1** ✓ |

Dos detalles que no son arbitrarios:

- **Datos e IA usa el tono 600, no el 700**, porque es el que pasa el umbral AA para ese violeta.
- **Ciberseguridad es granate, no rojo puro**, para que su color de sector no se confunda nunca con
  el estado de error.

Dónde se usa el color de sector: etiqueta de sector en la cabecera de cada publicación y en cada
perfil, fondo e iniciales del avatar sin foto, franja superior de la tarjeta de perfil, y pastillas
para *elegir* sector en los formularios. **Nunca** para decorar un control de interfaz: el
desplegable de sector de la barra superior es neutro a propósito.

### 3.5 Neutros

| Uso | Token | Hex | Contraste sobre blanco |
|---|---|---|---|
| Texto principal | `slate-900` | `#0F172A` | > 15:1 |
| Texto secundario | `slate-600` | `#475569` | 7,58:1 ✓ |
| Deshabilitado y marcadores de posición | `slate-400` | `#94A3B8` | solo decorativo, nunca texto con significado |
| Borde | `slate-200` | `#E2E8F0` | — |
| Fondo hundido dentro de una tarjeta | `slate-100` | `#F1F5F9` | — |
| Fondo de página | `slate-50` | `#F8FAFC` | — |
| Tarjetas | blanco | `#FFFFFF` | — |

### 3.6 Colores de estado

Son deliberadamente distintos de los cuatro de sector, para que nunca se confunda «esto es del
sector X» con «esto es un aviso».

| Estado | Texto | Hex | Fondo | Hex | Contraste |
|---|---|---|---|---|---|
| Éxito | `success-700` | `#15803D` | `success-50` | `#F0FDF4` | 5,02:1 ✓ |
| Aviso («te falta esta habilidad») | `warning-700` | `#B45309` | `warning-50` | `#FFFBEB` | 5,02:1 ✓ |
| Error | `error-700` | `#B91C1C` | `error-50` | `#FEF2F2` | 6,47:1 ✓ |
| Información | `info-600` | `#4F46E5` | `info-50` | `#EEF2FF` | 6,28:1 ✓ |

### 3.7 Profundidad: sombras y niveles de superficie

Tres niveles de sombra, con tinte `slate-900` y no negro puro, porque se ve menos sucia en pantalla
y en proyector:

| Token | Cuándo se usa |
|---|---|
| `shadow-card` | Reposo de **toda** tarjeta. Es el nivel por defecto |
| `shadow-card-hover` | Hover y foco de una tarjeta que es un enlace completo |
| `shadow-elevated` | Todo lo que flota sobre el contenido: menú del avatar, diálogo de confirmación, aviso flotante |

Y cuatro niveles de superficie: fondo de página `slate-50`; tarjeta blanca con borde `slate-200` y
`shadow-card`; hundido dentro de una tarjeta en `slate-100`; flotante en blanco con
`shadow-elevated`. Dos reglas no negociables: **nunca `slate-50` dentro de una tarjeta** —es el
color del fondo de página, cero contraste— y **nunca una tarjeta sin su sombra de nivel**, porque el
borde solo no la separa del fondo cuando ambos son casi blancos.

### 3.8 Modo oscuro: verificado, sin activar

No se construye en esta versión. Los tonos están calculados sobre fondo `slate-900` y comentados en
el bloque de tokens, listos para activar sin rehacer componentes.

| Token | Hex | Contraste sobre `slate-900` |
|---|---|---|
| `brand-400` | `#34D399` | 9,28:1 ✓ |
| `sector-ciberseguridad-400` | `#FB7185` | 6,63:1 ✓ |
| `sector-cloud-400` | `#38BDF8` | 8,33:1 ✓ |
| `sector-desarrollo-400` | `#FB923C` | 7,88:1 ✓ |
| `sector-datosia-400` | `#A78BFA` | 6,56:1 ✓ |

No lo actives sin volver a comprobar el contraste con una herramienta.

---

## 4. Tipografía

Tres familias, cargadas con el cargador de fuentes del propio entorno, cada una con un papel
cerrado:

| Familia | Pesos | Uso |
|---|---|---|
| **Inter** | 400, 500, 600 | Cuerpo, interfaz y formularios. Es la fuente por defecto de toda la aplicación |
| **Manrope** | 600, 700 | Títulos, nombre de marca y botones destacados |
| **JetBrains Mono** | 500 | Habilidades, porcentaje de encaje y certificaciones |

El reparto no es decorativo: la monoespaciada marca **los datos técnicos** —una habilidad, un
porcentaje, una certificación—, que es justo lo que el usuario lee de un vistazo y compara entre
perfiles.

### 4.1 Escala

| Clase | Tamaño / interlineado | Uso |
|---|---|---|
| `text-xs` | 12 / 16 | Metadatos, fechas |
| `text-sm` | 14 / 20 | Interfaz secundaria, etiquetas |
| `text-base` | 16 / 24 | Cuerpo y **campos de formulario** |
| `text-lg` | 18 / 28 | Subtítulo de tarjeta |
| `text-xl` | 20 / 28 | Título de sección |
| `text-2xl` | 24 / 32 | Título de página o de perfil |
| `text-3xl` | 30 / 36 | Titulares de entrada, registro y bienvenida |

### 4.2 Jerarquía de títulos: tabla cerrada

Cualquier título nuevo tiene que encajar en una de estas filas. No se inventa una clase intermedia.
Hay dos escalones de **peso**, no uno: *bold* para los dos títulos que marcan «estás en esta
pantalla o en este bloque», y *semibold* para los títulos que ya viven dentro de una tarjeta
identificada.

| Nivel | Tratamiento | Cuándo |
|---|---|---|
| **H1 de página** | Manrope 700, 24 px, tracking cerrado, `slate-900` (30 px en entrar, registro y bienvenida, que no compiten con una barra superior) | Un único H1 por página |
| **H2 de sección** | Manrope 700, 20 px, `slate-900` | Encabezado de un bloque grande dentro de la pantalla |
| **H3 o título de tarjeta propia** | Manrope 600, 18 px, `slate-900` | Título dentro de una tarjeta que es su propio bloque de información |
| **Título de tarjeta lateral** | Manrope 600, 16 px, `slate-900` | Cabeceras de tarjetas pequeñas: mi perfil, bloques de sugerencias |
| **Subtítulo o metadato** | Inter 500, 14 px, `slate-600` (16/18 px solo en el subtítulo del titular de la bienvenida) | Texto secundario pegado a cualquiera de los títulos anteriores |

### 4.3 Reglas firmes

- **16 px es el mínimo en todo campo de formulario**, incluidos los desplegables: por debajo, el
  navegador de iOS hace zoom automático al enfocar el campo.
- **14 px es el mínimo de cualquier texto de interfaz.**
- **Tracking cerrado solo en el H1**: es el único título grande en Manrope donde el espaciado por
  defecto se nota suelto. A 20 px o menos no aporta nada.

---

## 5. Tono de voz

### 5.1 La regla central: de tú, siempre, también a las empresas

Toda la interfaz, la página de bienvenida y cualquier texto de marca tratan de **tú**. Nunca de
vosotros: ni «vuestro», ni «podéis», ni «confirmad», ni «formáis», ni «os».

**Por qué:** detrás de una cuenta de empresa hay **una persona leyendo la pantalla**, no una sala. Y
mezclar los dos tratos es peor que elegir mal cualquiera de los dos. Ya pasó: el registro decía
«Crea **tu** cuenta» junto a «confirmad un correo de **vuestro** dominio», en la misma pantalla.

Cuidado con los plurales que parecen correctos y no lo son. «Ya **estáis** conectados» describe bien
una conexión mutua y sigue siendo trato de vosotros. Se dice **«Ya tienes conexión con esta
persona»**, que además evita concordar en género con quien lee.

### 5.2 Di qué se gana, no qué está bloqueado

Cuando alguien sin cuenta intenta hacer algo, el control **no se desactiva ni se tacha**. Se
sustituye, en el mismo sitio de la pantalla, por una invitación que nombra el beneficio concreto —
nunca un candado ni un «no disponible».

Así se escribe: «Crear cuenta para conectar», «Crea una cuenta para ver el contacto», «Crear cuenta
para postularme», «Crear cuenta para escribir», «Crear cuenta para publicar».

La regla generalizada: el texto usa **el verbo de la acción que la persona intentaba hacer**, no un
aviso genérico sobre lo que no puede.

### 5.3 Estados y acciones delicadas

- **«Descartar», nunca «rechazar».** Describe lo mismo con menos dureza para quien lo lee en su
  propia ficha de postulación.
- **El estado se dice siempre, también cuando es malo.** Una postulación pasa por enviada, vista,
  aceptada o descartada, y el profesional ve en cuál está la suya en todo momento. No hay un estado
  que se oculte porque sea incómodo de leer.
- **No se señala con alarma lo que falta.** El mismo principio que gobierna el color se aplica al
  texto: se nombra lo que hay.

### 5.4 Cómo se habla del dinero

- El número grande es siempre el **precio final con IVA**: 15 €. Nunca la base sin impuestos.
- La **base va en letra pequeña pegada al número grande**, no al final del bloque: «12,40 € de base
  + 21 % de IVA = 15,00 € por cuenta y mes». El artículo 60 del RDL 1/2007 obliga a informar del
  precio final completo también en publicidad, y el desglose tiene que leerse en el mismo golpe de
  vista.
- Nunca «desde 15 €» ni «15 € por usuario»: no hay escala de planes y una empresa es una cuenta.
- Se dice con claridad que **todavía no se puede contratar**, y por qué se publica el precio antes
  de poder cobrarlo. En una línea de letra pequeña bajo el precio, **nunca en un recuadro de alerta
  ámbar**: así no se lee como «esto está a medias».
- **Los formadores no pagan**, y se dice de forma explícita y repetida. No se deja deducir de una
  tabla.
- La letra pequeña del precio va en `slate-600`, nunca en `slate-400` ni `slate-500`: es información
  del precio, no un adorno, y por debajo de ese tono no llega al umbral de contraste AA.

### 5.5 Qué no se dice nunca

- **Testimonios o cifras inventadas.** Ni usuarios, ni clientes, ni logos, ni premios. Si no hay un
  dato real que citar, se omite; no se pone uno «orientativo».
- **Promesas de lo que la aplicación no hace hoy.** En concreto no existen todavía: alianzas
  editables, seguimiento entre empresas, subida de foto de perfil ni publicaciones con imagen.
  Ninguno de los cuatro se menciona como si funcionara.
- **Vender la verificación o el encaje.** «El encaje no se vende, es el producto» y «la verificación
  no se compra» son frases literales de la tabla de precios.
- **«Hazte premium».** No se pinta un botón que invite a contratar algo que no tiene forma de pago:
  no habría nada al otro lado.

### 5.6 Tabla «se dice / no se dice»

| Se dice | No se dice | Por qué |
|---|---|---|
| «Crea tu cuenta» | «Cread vuestra cuenta» | De tú, siempre, también a las empresas |
| «Ya tienes conexión con esta persona» | «Ya estáis conectados» | El plural parece correcto y sigue siendo trato de vosotros |
| «Descartar» | «Rechazar» | Lo mismo con menos dureza para quien lo lee en su propia ficha |
| «Crear cuenta para postularme» | «Función bloqueada» / «Inicia sesión» | Nombra el beneficio, no el candado |
| «Encajas al 67 %, te falta Terraform» | «67 % de encaje» | El encaje se explica habilidad por habilidad; nunca es un número desnudo |
| «Todavía no se puede contratar el premium» | Silencio sobre el precio, o «Próximamente» | Se publica el precio antes de poder cobrarlo; no se esconde el estado real |
| «15 € por cuenta y mes, IVA incluido» | «Desde 15 €» / «15 € por usuario» | No hay escala de planes ni cobro por persona |
| «El encaje no se vende, es el producto» | «Consigue más visibilidad con premium» | Lo que hace creíble LinkEdu no se pone a la venta |
| «El plan gratuito no es una prueba. No caduca» | «Prueba gratis 30 días» | El gratuito es un plan real, no un anzuelo con fecha |
| «Esta sección no tiene contenido todavía. No es un error» | Un enlace roto o una página en blanco | Se avisa de lo que falta en vez de disimularlo |

### 5.7 Los mensajes aprobados

Estos textos están aprobados y se citan tal cual. No se reescriben.

**Titular:**
> Encuentra al formador exacto de tu sector

**Subtítulo:**
> El sector exacto, no un mar de perfiles

**Párrafo de apoyo:**
> LinkEdu une a las empresas de formación con los formadores y creadores de contenido de su propia
> especialidad. Nada de currículums genéricos: cada perfil muestra cuánto encaja con lo que
> necesitas.

**Para empresas:**
> **Soy una empresa de formación**
> Encuentra formadores de tu sector y mira su encaje antes de escribirles.

**Para formadores:**
> **Soy formador/a o creador/a de contenido**
> Descubre las búsquedas abiertas de tu sector y postúlate.

Los dos accesos llevan el **mismo peso visual** porque ninguno de los dos públicos es secundario. Y
esa equivalencia vale también para cualquier presentación: el discurso para empresas y el discurso
para formadores van en el mismo orden de importancia, nunca uno «y también sirve para…».

---

## 6. Aplicaciones

### 6.1 La aplicación web

- **Barra superior**, fija en toda pantalla con o sin sesión: el logotipo a la izquierda, el buscador
  global con el desplegable de sector integrado, y a la derecha el estado de la cuenta —avatar,
  nombre y «Cerrar sesión» con sesión; «Estás como invitado» y «Crear cuenta» sin ella.
- **Tarjetas:** radio de 16 px, borde `slate-200`, fondo blanco, `shadow-card`, relleno de 16 px que
  sube a 24 px en pantalla grande. Si la tarjeta entera es un enlace, cambia a `shadow-card-hover` al
  pasar por encima o al recibir el foco.
- **Avatar: la forma distingue a una persona de una empresa**, no el color, que ya está comprometido
  con el sector. Persona, círculo. Empresa, cuadrado de esquinas redondeadas, con el radio subiendo
  según el tamaño para que la esquina se vea igual de redondeada en un logotipo pequeño y en uno
  grande. Sin foto, el fondo se tiñe con el tono 50 del sector y las iniciales con el 700.
- **Etiqueta de sector:** icono, nombre y color, siempre los tres juntos, en una pastilla de esquinas
  completamente redondeadas con fondo 50 y texto 700 del sector.
- **Radios:** 8 px en botones y campos, 16 px en tarjetas, completamente redondo en avatares,
  insignias y pastillas.
- **Botones:** el primario es verde `brand-700` con texto blanco, y es el único botón de la pantalla
  con sombra propia, para que la vista vaya primero a él. El secundario es blanco con borde, sin
  sombra a propósito: si todos tuvieran sombra, dejaría de servir para distinguir cuál es el
  principal.
- **Foco de teclado:** anillo verde de 2 px con separación, en todo elemento interactivo, y
  centralizado en los estilos base para que ningún componente se quede sin él.

### 6.2 La página de bienvenida

Rompe, a propósito y **solo ahí**, cuatro reglas que el resto de la aplicación mantiene cerradas:

1. **Cabecera propia**, sin la barra superior ni la inferior. En una pantalla de entrada no hay nada
   que buscar ni ninguna cuenta que mostrar: repetir la barra habría obligado a enseñar un buscador
   que no filtra nada y un hueco donde iría una cuenta que no existe.
2. **Dos botones primarios con el mismo peso visual**, uno por público. La regla de «un único
   primario por pantalla» da por hecho que hay una sola acción que importa; aquí hay dos públicos y
   la plataforma no existe sin los dos. Se distinguen solo por el texto, **sin iconos**: los únicos
   que existen ya significan «conectar» y «seguir».
3. **Titular a 30 px**, como en las pantallas de entrar y registro: sin barra superior con la que
   compartir protagonismo, puede ocupar el espacio que le corresponde.
4. **Subtítulo a 16/18 px** en lugar de los 14 px de cualquier otro subtítulo: aquí acompaña a un
   titular de 30 px y es la segunda frase del mensaje, no una nota al pie.

**Espaciado:** 48 px de relleno vertical por sección, que suben a 64 px en pantalla grande, y como
relleno propio de cada sección, no como margen entre ellas, para que una sección con fondo distinto
no deje una franja sin color antes de su contenido.

**Las tres capturas** van en el marco de nivel 1 —radio de 16 px, borde `slate-200`,
`shadow-card`—, nunca con sombra exagerada ni con un marco de navegador falso, que es justo el
aspecto de maqueta genérica del que la marca se aleja. Son capturas de **la interfaz real** a 390 px
de ancho, con los datos iniciales, no maquetas ni recortes de una captura más ancha.

**Color:** en esta pantalla el verde significa **solo** acción principal, porque no hay empresas
publicando ni encaje calculable y ninguna de las dos señales de tarjeta aplica. El resto se queda en
la escala neutra. Si hiciera falta dar vida a alguna sección, se usan los colores de sector, nunca
el verde.

### 6.3 El anuncio

Vídeo de 30 segundos a 1920 × 1080, sin voz, pintado fotograma a fotograma sobre un escenario que
simula un portátil con capturas reales de la interfaz.

**Tipografía:** las mismas tres familias, alojadas en el propio proyecto para no depender de una
fuente externa durante el renderizado. Cuatro tamaños cerrados, y ninguno más:

| Para qué | Familia y peso | Tamaño |
|---|---|---|
| Frase del primer plano, y solo de ese | Manrope 700 | 196 px |
| Rótulo y logotipo del cierre | Manrope 700 | 120 px |
| Subrótulo y frase de cierre | Inter 600 | 64 px |
| Micro-etiqueta: nombre de sector, quién es quién | JetBrains Mono 500, en versales | 36 px |

Es una **excepción solo del vídeo**, y está justificada: la escala de la aplicación llega a 30 px y
está pensada para una pantalla vista de cerca; un vídeo se ve de mucho más lejos. Los 196 px no son
un número a ojo: es el tamaño al que la frase más larga mide 1717 px y deja 101 px de margen a cada
lado del lienzo.

**Color:** reutiliza exactamente los tokens de la marca, con los mismos hexadecimales. El fondo del
lienzo y el bisel del portátil son `slate-900`, nunca negro puro, coherente con el tinte de las
sombras.

**Degradados:** el escenario usa degradados entre tonos de marca o de sector hacia `slate-800` para
dar volumen al portátil sobre el fondo. Es una **diferencia deliberada respecto a la interfaz**,
donde los degradados están descartados: el anuncio es un medio distinto y ahí el degradado da
profundidad a un objeto simulado, no decora un botón. `[PENDIENTE: dato]` — esta excepción vive hoy
como comentario en el código, no como decisión de marca escrita; conviene fijarla si el manual va a
gobernar también el vídeo.

**Cierre:** fondo verde oscuro a `slate-900`, logotipo en Manrope 700 de 120 px en blanco, y debajo
el titular ya aprobado de la bienvenida. Es el único sitio donde el logotipo se ve en negativo.

**Qué dice:** el anuncio no inventa mensaje. Reproduce en vídeo la misma arquitectura: apertura en
tres cortes («Una red.» / «Un sector.» / «El formador exacto.»), la empresa publica lo que busca, el
encaje se explica («No es suerte. Es encaje.»), un color para cada sector, la postulación y la
aceptación en pantalla partida, y cierre con el titular de la bienvenida. **Sin precio, sin premium,
sin cifras y sin testimonios**: en 30 segundos no caben los avisos que la ley obliga a poner junto a
los 15 €.

`[PENDIENTE: dato]` — teñir la pantalla entera con el tono 700 de cada sector, como hace uno de los
planos, no está aprobado en ningún documento como aplicación oficial de la marca. Funciona en el
vídeo; conviene decidir si se admite en otros soportes.

---

## 7. Usos incorrectos

| No hagas esto | Por qué |
|---|---|
| Azul tipo LinkedIn, en cualquier tono | Es la referencia de la que LinkEdu se aleja. El verde esmeralda existe precisamente para no competir con ese azul, y la familia azul y violeta está reservada a los sectores |
| Sombras exageradas (`shadow-2xl` o equivalente) | Se ven planas y anticuadas proyectadas. La escala propia tiene techo deliberado en `shadow-elevated` |
| Degradados de «SaaS corporativo» dentro de la interfaz | Es el aspecto de panel de administración genérico que la marca descarta. Solo se admiten, documentados, en el escenario del anuncio |
| `slate-50` dentro de una tarjeta | Es el tono del fondo de página: cero contraste de profundidad. Para hundido, siempre `slate-100` |
| Una tarjeta sin su sombra de nivel | El borde solo no la separa del fondo cuando los dos son casi blancos |
| El color como único portador de significado | Deja fuera a quien no distingue bien los colores. Sector siempre con icono y nombre; encaje siempre con porcentaje y texto; coincide y falta siempre con icono y texto |
| Semáforo rojo, ámbar y verde en el encaje | Chocaría con el granate de Ciberseguridad y añadiría un tercer sistema de color. Y el color debe marcar presencia de encaje, nunca su falta |
| Dar un sexto significado al verde | Ya significa exactamente cinco cosas. Una sexta diluye las otras cinco |
| Mezclar una variante nombrada y una arbitraria de la misma propiedad | Error real y caro: mezclarlas hizo que una columna entera de la portada no llegara a su sitio **en ningún ancho de pantalla**, porque el orden del CSS ganaba a la especificidad |
| Quitar el contorno de foco sin sustituirlo | Deja a quien navega con teclado sin saber dónde está. El sustituto es no negociable y ya está centralizado |
| Texto de interfaz por debajo de 14 px, o campos por debajo de 16 px | Por debajo de 14 px deja de leerse en proyector; por debajo de 16 px en un campo, iOS dispara el zoom automático al enfocar |
| Usar las pastillas de sector como filtro | El filtro vive en el desplegable de la barra superior. Las pastillas son solo para *elegir* sector en un formulario. Dos mecanismos de sector en la misma pantalla confunden |
| Reutilizar los iconos de persona y empresa con otro significado | Ya significan «conectar con esta persona» y «seguir a esta empresa». Darles un segundo significado es exactamente lo que la marca prohíbe para el color, aplicado a un icono |
| Inventar un testimonio, una cifra de usuarios o un logo de cliente | La marca se sostiene sobre decir la verdad también cuando no favorece. Un solo dato inventado se lleva por delante los seis valores |

---

## 8. Accesibilidad de la marca

Ocho puntos, ninguno negociable.

1. **Contraste:** 4,5:1 como mínimo en texto normal y 3:1 en texto grande. Todos los colores de este
   manual están verificados sobre blanco, y los del modo oscuro sobre `slate-900`.
2. **El color nunca es el único portador de significado.**
3. **Foco de teclado siempre visible**, nunca suprimido sin sustituto.
4. **Texto mínimo:** 16 px en campos de formulario, 14 px en cualquier texto de interfaz.
5. **Objetivos táctiles de 44 × 44 px como mínimo** en móvil.
6. **Un solo H1 por página**, jerarquía de encabezados sin saltos, iconos funcionales con etiqueta
   accesible y decorativos marcados como tales.
7. **Errores de formulario anunciados** a los lectores de pantalla, no señalados solo con color.
8. **Respeta la preferencia de movimiento reducido:** transiciones de 150 a 200 ms, y nada
   decorativo si la persona lo ha desactivado.

Una regla más, que es de marca y no solo técnica: **toda imagen lleva su descripción escrita a
mano**, mirándola. Sin descripción, la imagen no se muestra. Un texto alternativo generado
automáticamente —«imagen compartida por X»— no describe nada. Los retratos la llevan porque dicen
algo que el texto de al lado no dice; los logotipos geométricos son decorativos, porque su
significado es el nombre de la empresa y ese nombre va escrito al lado.
