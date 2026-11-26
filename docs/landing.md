# Página de bienvenida (landing)

Última actualización: 2026-11-25

Pantalla para **quien llega sin sesión**. Amplía la portada (`src/app/(inicio)`) para el
visitante anónimo. Quien ya tiene sesión sigue yendo al feed y el **modo invitado no cambia**.

Este documento tiene dos partes:
1. **Decisiones tomadas** por la persona (abajo). Son firmes: no se reabren al construir.
2. **Propuesta consolidada** (textos, estructura y tabla de precios), preparada por
   `especialista-marketing`, `especialista-diseno` y `especialista-negocio` y **aprobada el
   2026-11-25**. Es el plan de construcción: lo que no esté aquí, se pregunta.

---

## 1. Decisiones tomadas (2026-11-25)

1. **Formadores gratis, sin premium propio** (ya aplicado en el producto). El premium es solo
   para cuentas de **empresa**. La tabla de precios no puede insinuar un plan de pago para
   profesionales.
2. **Función premium adicional: exportar postulaciones a CSV.** Todavía **no está construida**.
   Mientras no exista, la tabla de precios **no puede nombrarla**: o se construye antes, o se deja
   fuera de la tabla.
3. **Precio: 15 € con el IVA incluido**, expresado **"por cuenta y mes"**. La base (12,40 €) va en
   **letra pequeña**. Ni "desde 15 €" ni "por usuario".
4. **Los cuatro enlaces del pie** (Contacto, Privacidad, Términos de uso, Cookies) van a una
   **página-aviso `/legal/pendiente`**, que dice con claridad que ese contenido todavía no existe.
   **"Contacto" no usa ningún correo personal.**
5. **El paso 2 de "cómo funciona" para empresas es real**: publicar una búsqueda ya existe
   (`/busquedas/nueva`). Se puede contar sin reservas.
6. **Titular**: «Encuentra al formador exacto de tu sector».
   **Subtítulo**: «El sector exacto, no un mar de perfiles».
7. **Cuatro excepciones a la guía visual, aprobadas** (anotadas en `docs/guia-visual.md`,
   decisión 15). Las tres primeras, el 2026-11-25 antes de construir; la cuarta, el mismo día al
   ver la pantalla hecha:
   - esta pantalla lleva **su propia cabecera**, sin `BarraSuperior` ni `BarraInferior`;
   - **dos botones primarios con el mismo peso**, porque hay dos públicos y ninguno es secundario;
   - **H1 a `sm:text-3xl`**, como en `/entrar` y `/registro`;
   - **subtítulo del titular a `text-base sm:text-lg`**, en vez del `text-sm` de la fila
     "Subtítulo / metadato bajo un título": aquí acompaña a un H1 de 30px, no a un título de 20,
     y a 14px se leía como una nota al pie en vez de como la segunda frase del mensaje.

### Estructura aprobada, en orden

| # | Bloque | Qué lleva |
|---|---|---|
| 1 | Cabecera | "Entrar", "Crear cuenta" y acceso de invitado |
| 2 | Mensaje principal | Titular, subtítulo y **dos accesos**: empresa y formador/a, a `/registro?tipo=` |
| 3 | Cómo funciona | Por lado: el de la empresa y el del formador |
| 4 | Diferenciadores | Encaje, verificación por dominio y búsquedas abiertas |
| 5 | Capturas | **3 capturas de la propia aplicación**, con datos del seed |
| 6 | Precios | Tabla gratuito/premium (~14 filas) |
| 7 | Pie | Los cuatro enlaces a `/legal/pendiente` |

**La tabla de precios**, en detalle:
- unas **14 filas**, con el **"para quién" solo donde difiera** entre empresa y formador;
- **aviso** de que todavía **no se puede contratar premium** y de que el precio es **orientativo**;
- botones **"Crear cuenta gratis"** y **"Crear cuenta"**, los dos a `/registro`;
- **sin "Hazte premium"**: no se pinta un botón que no hace nada.

### Reglas de escritura (no negociables)

- **Trato de tú**, siempre, también a las empresas (sección 1 de `docs/guia-visual.md`).
- **Nada de testimonios, cifras de usuarios ni logos de clientes** inventados.
- **No prometer nada que hoy no funcione.** En concreto, hoy **no** existen: alianzas editables,
  seguir entre empresas, subir foto de perfil y publicaciones con imagen. No se mencionan.
- No se inventan requisitos: lo que no esté en `docs/producto.md` o aquí, se pregunta.

### Consecuencias técnicas conocidas

- Hay que **mover el `redirect("/entrar")`** de `src/app/(app)/layout.tsx`, que hoy impide que un
  anónimo llegue a la portada. La primera pantalla sin sesión pasa a ser esta, no `/entrar`.
- `/registro` **todavía no lee `?tipo=`**: el tipo de cuenta se elige con pestañas en el cliente
  (`FormularioRegistro.tsx`). Hay que añadir que el parámetro preseleccione la pestaña.
- `/legal/pendiente` **no existe**: hay que crearla.

### Decisiones de cierre (aprobadas el 2026-11-25)

Con esto la sección 3 queda resuelta y la propuesta pasa a ser el plan de construcción.

8. **La tabla sale con 14 filas y el aviso previo.** El premium visible se sostiene sobre **dos**
   diferencias. La exportación a CSV **queda fuera de la tabla** y anotada como futura; si se
   construye, se añade como fila 15 y el aviso pasa de "dos cosas" a "tres cosas".
9. **Título del bloque de precios**: «Gratis para los formadores. Casi todo gratis para las
   empresas.»
10. **Espaciado entre secciones**: `py-12 sm:py-16` por `<section>`. Añadido a la tabla de la
    sección 5 de `docs/guia-visual.md` como fila nueva, sin tocar las dos que ya había.
11. **El acceso sin cuenta usa el mismo texto que `/entrar`**: «Entrar como invitado». No se
    inventa una etiqueta nueva. Como en `/entrar`, es un `form` que llama a `entrarComoInvitado`
    (pone la cookie y redirige), no un enlace.
12. **Etiqueta del segundo acceso**: forma con barra, «Soy formador/a o creador/a de contenido».
13. **Tercera captura**: la vista del **formador** en `/busquedas/[id]`, con su encaje.
14. **El pie no lleva línea de marca**: solo el logotipo y los cuatro enlaces. **Actualizado el
    2026-11-26**: al desplegar una demostración de evaluación (`docs/despliegue.md`), "Privacidad"
    pasó a llevar a un aviso real (`/legal/privacidad`) en vez de a `/legal/pendiente`; los otros
    tres enlaces de este bloque (y todo lo de más abajo que dice "los cuatro a `/legal/pendiente`")
    sigue describiendo lo que había antes de ese cambio.
15. **Sin iconos en los dos accesos.** La condición era "solo si ya existen en la aplicación", y
    los únicos que hay (`IconoPersonaMas`, `IconoEmpresaMas`) ya significan **"conectar con esta
    persona"** y **"seguir a esta empresa"**: reutilizarlos aquí les daría un segundo significado,
    que es justo lo que la guía prohíbe para el color. Los dos accesos se distinguen por el texto.
16. **Si hay que recortar la tabla, no cae ninguna diferencia de premium**: las filas 13 y 14 se
    quedan siempre. La prescindible sigue siendo la 4 (mirar sin cuenta).
17. **Los puntos que no estaban decididos se resuelven con la recomendación de los especialistas**,
    salvo que afecten a **precios, datos personales o prometan algo que hoy no funcione**: en esos
    tres casos se pregunta.

- La landing tiene que vivir **fuera** del layout `(app)`, o ese layout tiene que saber **no pintar
  `BarraSuperior`** cuando la ruta es la portada anónima. Si no, la excepción de "cabecera propia"
  no es real: la barra se pintaría igualmente por encima.

---

## 2. Propuesta consolidada (aprobada el 2026-11-25)

Preparada el 2026-11-25 por `especialista-marketing` (textos), `especialista-diseno` (estructura
visual) y `especialista-negocio` (precios). Donde los tres no coincidían, decidió la persona:
ver "Decisiones de cierre" en la sección 1.

### Bloque 1 — Cabecera

Propia de esta pantalla, sin `BarraSuperior`. Es `sticky top-0 border-b border-slate-200 bg-white`:
el camino de "Crear cuenta" tiene que seguir a mano durante los siete bloques de desplazamiento.

| Elemento | Texto | Tratamiento |
|---|---|---|
| Logo | LinkEdu | Enlace a `/` |
| Entrar | **Entrar** | Enlace, `text-sm font-medium text-slate-600` |
| Crear cuenta | **Crear cuenta** | `Boton`/`BotonEnlace` primario, tamaño pequeño |
| Acceso de invitado | **Entrar como invitado** | `form` con `entrarComoInvitado`, estilo de enlace, nunca un tercer botón |

Se usa **el mismo texto que ya usa `/entrar`** (decisión 11): una misma puerta no se llama de dos
maneras distintas según la pantalla desde la que se entre. Y, como allí, no es un enlace sino un
`form` que llama a la acción `entrarComoInvitado`, porque hay que poner la cookie de invitado.

En móvil, una sola fila (logo a la izquierda; "Entrar" y "Crear cuenta" a la derecha) y, si no cabe,
el enlace de invitado baja de línea con `flex-wrap`, el mismo recurso que ya usa `BarraSuperior`.

### Bloque 2 — Mensaje principal

Titular y subtítulo, firmes (decisión 6). El subtítulo va a `text-base sm:text-lg`, la cuarta
excepción de la decisión 7:

> # Encuentra al formador exacto de tu sector
> El sector exacto, no un mar de perfiles

Párrafo de apoyo, debajo:

> LinkEdu une a las empresas de formación con los formadores y creadores de contenido de su
> propia especialidad. Nada de currículums genéricos: cada perfil muestra cuánto encaja con lo
> que necesitas.

Los dos accesos, **mismo componente, mismo tamaño, mismo `bg-brand-700`**. No se distinguen por
peso visual sino por el texto, que nombra a cada público. **Sin iconos** (decisión 15):

| Destino | Etiqueta | Línea debajo |
|---|---|---|
| `/registro?tipo=empresa` | **Soy una empresa de formación** | Encuentra formadores de tu sector y mira su encaje antes de escribirles. |
| `/registro?tipo=profesional` | **Soy formador/a o creador/a de contenido** | Descubre las búsquedas abiertas de tu sector y postúlate. |

En móvil se apilan a ancho completo: `flex flex-col gap-3 sm:flex-row sm:gap-4` y
`w-full sm:w-auto`.

### Bloque 3 — Cómo funciona, por lado

H2 "Cómo funciona" y dos H3 paralelos. Los seis pasos corresponden a funciones que **ya existen**.

**Si eres una empresa de formación**

1. **Crea tu cuenta** — Regístrate con el correo de tu empresa. Si su dominio coincide con tu web, quedas verificada.
2. **Publica una búsqueda** — Indica título, modalidad y entre 1 y 8 habilidades que necesitas de tu sector.
3. **Elige con quién hablar** — Revisa las postulaciones ordenadas por encaje y escribe a quien te interesa.

**Si eres formador o creador de contenido**

1. **Crea tu perfil** — Indica tu sector y tus habilidades, cada una con su nivel.
2. **Mira tu encaje** — Encuentra las búsquedas abiertas de tu sector y cuánto encajas en cada una.
3. **Postúlate** — Envía tu candidatura y sigue su estado: enviada, vista, aceptada o descartada.

### Bloque 4 — Diferenciadores

H2 "Por qué LinkEdu". Tres tarjetas.

**Encaje explicado**
Cada perfil recibe un porcentaje según las habilidades que pide la empresa, y se explica qué falta:
«encajas al 67 %, te falta Terraform». No es una nota misteriosa, es una lista.

**Empresas verificadas por dominio**
Comprobamos que la empresa usa un correo de su propio dominio, no uno gratuito como Gmail. Si ese
dominio coincide con su web, aparece el distintivo de verificación.

**Búsquedas abiertas, no un tablón genérico**
Cada búsqueda es de un sector concreto y dice exactamente qué habilidades hacen falta. Te postulas
sabiendo qué te pide esa empresa, no adivinando si tu perfil le interesa.

Se reutilizan `IndicadorEncaje` (en su versión compacta, con un dato de ejemplo fijo: sin sesión no
hay encaje que calcular), `DistintivoVerificado` y `EtiquetaSector`/`IconoSector`.

### Bloque 5 — Tres capturas de la aplicación

H2 "Así se ve". Capturas **reales con datos del seed**, no maquetas.

| # | Pantalla | Pie de foto | Texto alternativo |
|---|---|---|---|
| 1 | Portada / feed | Tu feed mezcla publicaciones de empresas y formadores, filtradas por tu sector. | Feed de LinkEdu en un móvil, con el sector Cloud y DevOps elegido en la barra de arriba. Una búsqueda abierta de CloudForge Training sale sobre fondo verde porque quien la mira encaja al 67 %: coincide en Kubernetes y Docker, y le falta Terraform. |
| 2 | `/buscar`, pestaña Formadores | Busca formadores por sector y habilidades: la lista se ordena sola por quién encaja más. | Pestaña Formadores del buscador de LinkEdu, con el aviso «3 formadores, ordenados por encaje con las 3 habilidades exigidas». El primero encaja al 100 % y coincide en las tres: Machine learning, Python y SQL. Debajo empieza el segundo resultado. |
| 3 | `/busquedas/[id]`, vista del formador | Cada búsqueda explica tu encaje habilidad por habilidad, antes de que te postules. | Pantalla de una búsqueda publicada por una empresa de formación, con el porcentaje de encaje del profesional que la mira y las habilidades que le faltan, junto al botón para postularse. |

Para las capturas 2 y 3 se usa la pareja de la prueba del flujo principal: **DataMind Academy** y
**Adrián Font**, encaje del 67 %. Es la única del seed comprobada como tal. La captura 1 va con
**Diego Salazar** y la búsqueda de **CloudForge Training**: 2 de 3 habilidades, el único encaje de
Cloud y DevOps que pasa del 50 % y por tanto se tiñe de verde.

**Los dos primeros textos alternativos cambiaron al tomar las capturas**: describían cosas que la
imagen final no enseña (publicaciones en plural en la primera, casillas de habilidades marcadas en
la segunda, que en móvil quedan debajo de los resultados). El alt cuenta la imagen que hay.

Por lo mismo, el **segundo alt se corrigió al repetir las capturas**: decía que el segundo
resultado encaja al 67 % y que de cada uno se ven las habilidades que le faltan, y en la imagen
el segundo resultado solo asoma por abajo —nombre y retrato— sin su porcentaje, y el primero
encaja al 100 %, así que no le falta ninguna.

Cómo se hacen y cómo se colocan:
- **Tomadas a ancho de móvil real** (viewport de 390px), **no recortadas de una captura de 1280px**:
  ese es el riesgo real del bloque — una captura ancha reducida a una columna de móvil deja el texto
  ilegible.
- Cada una enfocada en un fragmento concreto (una tarjeta del feed, el indicador de encaje, la ficha
  de una búsqueda), no una página entera de desplazamiento.
- Marco de **nivel 1** de la guía: `rounded-2xl border border-slate-200 shadow-card`. Nunca
  `shadow-2xl` ni un marco de navegador falso (es justo el aspecto de "maqueta de SaaS genérico"
  que la guía descarta).
- `grid grid-cols-1 gap-6 lg:grid-cols-3`, cada captura en su `Tarjeta` con el pie debajo en
  `text-sm text-slate-600`.
- Viven en `public/landing/`, en paralelo a `public/seed/`. Se toman a mano con las cuentas de
  prueba de `docs/estado.md`; **no se generan con IA**, a diferencia de retratos y logotipos del
  seed: son capturas de la interfaz real, así que tienen que ser literalmente eso.

### Bloque 6 — Precios

H2: **Gratis para los formadores. Casi todo gratis para las empresas.**

Entradilla, debajo:

> LinkEdu es gratis entero para formadores y creadores de contenido: no hay plan de pago para
> profesionales. Para una empresa de formación también es gratis, con dos límites que el premium
> levanta. Te los enseñamos abajo, fila por fila.

**Aviso previo, justo encima de la tabla** (no es adorno: evita que doce celdas "Igual" se lean
como engaño):

> **Hoy el premium cambia dos cosas**, las dos de la cuenta de empresa: ver la lista de quién ha
> visitado tu perfil y abrir 100 conversaciones nuevas al mes en lugar de 15. El resto de la tabla
> es igual en los dos planes, y lo decimos antes de que lo cuentes tú.

#### Las 14 filas, en tres bloques

El **"para quién"** no es una columna: es el **título de cada bloque**. Así se cumple la decisión
("solo donde difiera") sin meter una tercera columna que en 360px no cabría, y el formador lee sus
cuatro filas seguidas en vez de intercaladas.

Cabeceras de las dos columnas de plan:

- **Gratuito** — `0 €, sin caducidad`
- **Premium** — `15 € por cuenta y mes, IVA incluido · solo cuentas de empresa`

**Bloque A — Igual para todo el mundo** (sin "para quién")

| # | Qué puedes hacer | Gratuito | Premium |
|---|---|---|---|
| 1 | El feed de tu sector | Los cuatro tipos de publicación mezclados: publicaciones, logros, novedades de curso y búsquedas. Publicas, das me gusta y comentas sin límite, y filtras por sector desde el buscador de arriba. | Igual. |
| 2 | Buscar, en dos pestañas | Formadores por sector, texto y habilidades, ordenados por encaje y con filtro de encaje mínimo. Empresas por sector, con el número de búsquedas abiertas de cada una y filtro de verificadas. | Igual. |
| 3 | El encaje, explicado | Cada porcentaje dice en qué coincidís y qué falta: «encaja al 67 %, le falta Terraform». En la búsqueda, en el feed y en cada postulación. | Igual: el encaje no se vende, es el producto. |
| 4 | Mirar sin cuenta | Puedes ver el feed, los perfiles públicos y las búsquedas sin registrarte. Para dar me gusta, comentar, escribir o postularte hace falta cuenta. | Igual. |

**Bloque B — Si eres formador o creadora de contenido**

| # | Qué puedes hacer | Gratuito | Premium |
|---|---|---|---|
| 5 | Tu perfil | Titular, resumen, sector, ubicación, disponibilidad, tus habilidades con su nivel y quién puede ver tu perfil: cualquiera, solo empresas verificadas o nadie. | Igual: los formadores no pagan. |
| 6 | Postularte a una búsqueda | Te postulas a cualquier búsqueda abierta y ves el estado de cada una: enviada, vista, aceptada o descartada, con su encaje de hoy. | Igual: los formadores no pagan. |
| 7 | A quién puedes escribir | A tus conexiones aceptadas, a las empresas que sigues y a aquellas a cuyas búsquedas te has postulado. Y a cualquiera que te haya escrito antes: responder siempre se puede. Sin límite mensual. | Igual: los formadores no pagan. |
| 8 | Quién ha visto tu perfil | La lista completa de quién ha entrado y cuándo. | Igual: para un formador esto ya es gratis. |

**Bloque C — Si eres empresa de formación**

| # | Qué puedes hacer | Gratuito | Premium |
|---|---|---|---|
| 9 | Tu perfil de empresa | Nombre, descripción, web y los sectores en los que trabajas, con tus búsquedas abiertas a la vista. | Igual. |
| 10 | Distintivo de verificación | Lo consigues confirmando un correo de tu propio dominio que coincida con tu web. Gratis. | Igual: la verificación no se compra. |
| 11 | Publicar y cerrar búsquedas | Publicas todas las búsquedas que quieras, sin límite, con título, texto, modalidad y de 1 a 8 habilidades de tu sector. Y las cierras cuando quieras. | Igual: el número de búsquedas no depende del plan. |
| 12 | Las postulaciones que recibes | Todas, ordenadas por encaje, diciendo en qué coincide cada persona y qué le falta. Aceptas o descartas, y puedes deshacerlo mientras la búsqueda siga abierta. | Igual. |
| 13 | Conversaciones **nuevas** al mes | **15 conversaciones nuevas al mes** con formadores con los que no tienes relación previa. | **100 conversaciones nuevas al mes.** |
| 14 | Quién ha visto tu perfil | **El número de visitas** que ha recibido tu perfil. | **La lista completa**: quién ha entrado y cuándo. |

Las filas **13 y 14** son las dos únicas donde cambia algo: llevan una etiqueta pequeña
**"Lo que añade el premium"** al principio de la celda premium. La palabra **"nuevas"** va en
negrita dentro de la fila 13: confundir "15 conversaciones nuevas al mes" con "15 mensajes al mes"
es el malentendido más probable y el más caro.

#### Cómo se lee en un móvil de 360px

Catorce filas × dos columnas de plan dan celdas de ~170px: no cabe. La maquetación propuesta es la
misma en los dos anchos, y lo que cambia es la dirección:

- **Tres bloques, cada uno una `Tarjeta`**, con su H3 (el "para quién") y las filas dentro.
- **Nada de `<table>` usada como maquetación**: cada fila es "qué puedes hacer" + lo de cada plan,
  con `divide-y divide-slate-100` entre filas (un borde por cada una de las catorce sería ruido) y
  `min-h-11` por fila.
- **Escritorio (`lg:`)**: tres columnas por fila (función · gratuito · premium), con la cabecera de
  plan una sola vez arriba. El efecto visual es de tabla sin usar el elemento.
- **Móvil**: la fila se apila — función en negrita, y debajo "Gratuito: …" y "Premium: …". Sin
  desplazamiento horizontal y sin nada oculto por `overflow`.
- **Orden del DOM igual en los dos anchos**: Gratuito antes que Premium, sin trucos de `order-*`.
- Si una celda se resuelve con ✓/✗, va con `aria-label` ("Incluido" / "No incluido"): el color y el
  icono solos no bastan (sección 8 de la guía visual).

#### Precio y letra pequeña

Grande, junto a la cabecera de la columna Premium:

> **15 € por cuenta y mes, IVA incluido**

Pequeña, **pegada debajo** (no al pie del bloque: el art. 60 del RDL 1/2007 obliga a informar del
precio final completo también en publicidad, y el desglose tiene que leerse en el mismo golpe de
vista). En `text-xs text-slate-600`, **no `slate-500`**, que se queda en 4.39:1 y no llega al
umbral AA — es información del precio, no un adorno:

> 12,40 € de base + 21 % de IVA = 15,00 € por cuenta y mes. Una empresa es una cuenta: no se cobra
> por usuario y no hay escala de planes, así que el precio no es "desde" nada.

Aviso de que todavía no se puede contratar:

> **Todavía no se puede contratar el premium.** No hay forma de pagar en LinkEdu y hoy no se
> cobra nada a nadie: ni a las empresas ni a los formadores. Publicamos el precio antes de poder
> cobrarlo porque preferimos que sepas de antemano qué será de pago el día que exista, en vez de
> que te lo encuentres luego. Hasta entonces, los 15 € son **orientativos** y pueden cambiar; lo
> que uses hoy no se te va a facturar.

Resto de la letra pequeña del bloque:

> **Los formadores no pagan.** No existe plan premium para profesionales, y esta tabla no es la
> antesala de uno: para un formador o creador de contenido, LinkEdu es gratis entero.
>
> **Qué cuenta como "conversación nueva".** Solo las que abres tú, empresa, con un formador con el
> que no tenías relación previa. Responder no cuenta. Tampoco cuentan las conversaciones con quien
> ya te sigue o se ha postulado a una de tus búsquedas. Se cuenta por mes natural. Para escribir a
> un formador con el que no tienes relación hace falta estar verificada; sin verificar puedes
> escribir a quien se haya postulado a una de tus búsquedas.
>
> **Visitas y privacidad.** Tú decides quién puede ver tu perfil —cualquiera, solo empresas
> verificadas o nadie— desde la edición de tu perfil. Las visitas de quien entra sin cuenta no se
> registran.
>
> **El plan gratuito no es una prueba.** No caduca, no recorta el feed ni la búsqueda y no limita
> cuántas búsquedas publicas.

#### Botones

**Confirmado: ningún botón "Hazte premium"**, porque no habría nada al otro lado.

- **Crear cuenta gratis** → `/registro` (bajo el bloque gratuito)
- **Crear cuenta** → `/registro` (bajo el bloque premium)
- Entre los dos o debajo: *Se crea la misma cuenta por los dos botones: hoy no hay nada que
  contratar.*

En móvil, con los tres bloques apilados, basta **un** botón "Crear cuenta gratis" al final: dos
botones idénticos a la misma dirección, uno debajo del otro, no aportan nada.

### Bloque 7 — Pie

**Sin línea de marca** (decisión 14): solo el logotipo y los cuatro enlaces.

Cuatro enlaces, los cuatro a `/legal/pendiente`, con un parámetro que distinga cuál se pulsó
(`?seccion=contacto`, `privacidad`, `terminos`, `cookies`), para que la página-aviso diga de qué
sección habla:

**Contacto** · **Privacidad** · **Términos de uso** · **Cookies**

En móvil, los cuatro enlaces con objetivo táctil de 44px (`min-h-11`): hay que comprobarlo a mano,
no lo trae ningún componente.

**Texto de `/legal/pendiente`** (igual para las cuatro; cambia solo el nombre de la sección):

> ### [Contacto / Privacidad / Términos de uso / Cookies] — todavía no disponible
>
> Estamos construyendo LinkEdu por partes y esta sección no tiene contenido todavía. No es un
> error: aquí no falta nada, es que aún no hemos llegado. Vuelve más adelante.
>
> [Volver a la portada]

Para **Contacto** en concreto: no se pone ningún correo, ni personal ni genérico inventado. El
enlace lleva a esta misma página-aviso; cuando exista un canal real, se sustituye el texto de esa
variante.

### Retícula, espaciado y títulos

- **Un solo punto de corte, `lg:` (1024px)**, como el resto de la aplicación. No se mezcla con
  `min-[…]:` sobre la misma propiedad (trampa conocida, `docs/decisiones-tecnicas.md`).
- Contenedor de página: `max-w-6xl mx-auto px-4 sm:px-6`, el mismo de cualquier `<main>`. La
  landing no inventa un ancho nuevo. El texto largo (mensaje principal, "cómo funciona") se acota a
  `max-w-2xl`/`max-w-3xl` para no estirar líneas de 90 caracteres.
- **Espaciado entre secciones**: `py-12 sm:py-16` por `<section>` (decisión 10, ya en la guía).
  Dentro de cada sección sigue valiendo la regla de dos niveles de la guía.
- **Jerarquía de títulos**, sin saltos y con un solo `<h1>`:

| Bloque | Encabezado | Nivel de la sección 4 de la guía |
|---|---|---|
| 1. Cabecera | ninguno (es navegación) | — |
| 2. Mensaje principal | **H1**: el titular, con `sm:text-3xl` (excepción aprobada) | H1 de página |
| 3. Cómo funciona | H2 "Cómo funciona" + dos H3 (empresa / formador) | H2 de sección + H3 |
| 4. Diferenciadores | H2 "Por qué LinkEdu" | H2 de sección |
| 5. Capturas | H2 "Así se ve" | H2 de sección |
| 6. Precios | H2 "Gratis para los formadores…" + tres H3 (los tres bloques de la tabla) | H2 de sección + H3 |
| 7. Pie | ninguno (es navegación) | — |

### Color: sin un tercer significado para el verde

El verde de marca ya dice dos cosas en el feed (franja = publica una empresa; fondo = esa búsqueda
encaja contigo). En la landing no hay empresas publicando ni encaje calculable, así que ninguna de
las dos señales aplica y no hay riesgo de inventarle una tercera. En esta pantalla el verde se usa
**solo como acción principal** (`bg-brand-700`), que es lo que ya significa en toda la aplicación:
los dos accesos y los dos botones de precios. El resto se queda en `slate`; nada de fondos verdes
decorativos en cabecera, mensaje principal o pie. Si hubiera que dar vida a alguna sección, se usan
los **colores de sector**, no el verde.

### Componentes

**Se reutilizan**: `Boton`/`BotonEnlace`, `Tarjeta`, `EtiquetaSector`, `IconoSector`,
`DistintivoVerificado`, `IndicadorEncaje`/`BarraEncaje`, `Avatar`.

**No se usa icono en los dos accesos**: los únicos de persona y empresa que existen
(`IconoPersonaMas`, `IconoEmpresaMas`) ya significan "conectar" y "seguir" (decisión 15).

**Hay que construir**: la cabecera propia (no es `BarraSuperior`: sin buscador ni estado de cuenta),
el par de accesos del mensaje principal, los tres bloques de la tabla de precios (hoy no hay ninguna
tabla en ninguna pantalla), el pie y la página `/legal/pendiente`. Las tres capturas son imágenes,
no componente.

### Accesibilidad: lo que hay que vigilar

1. Los botones primarios usan `brand-700`/`brand-800`, ya verificados (5.48:1 / 7.69:1): nada nuevo.
2. La base del precio en `text-slate-600`, nunca `slate-500` (4.39:1, por debajo de AA).
3. Un solo `<h1>`, el titular del bloque 2.
4. Foco visible: todo sale de `Boton`/`BotonEnlace`, que ya lo traen. No pisarlo.
5. Cada captura con su descripción escrita a mano; no son decorativas.
6. Objetivos táctiles de 44px en los dos accesos y en los cuatro enlaces del pie.
7. En la tabla, ✓/✗ siempre con `aria-label`.

---

## 3. Plan de construcción — **hecho** (2026-11-25)

Un commit por bloque, y en cada uno la aplicación queda entera. Los cinco están hechos, más uno
de arreglo de las capturas.

| # | Commit | Qué entra |
|---|---|---|
| 1 | Guardia de sesión y `?tipo=` | El `redirect("/entrar")` deja de vivir en el layout de `(app)` y pasa a la portada, que es la única pantalla que necesita decidir. `/registro` aprende a leer `?tipo=empresa` y `?tipo=profesional`. **El anónimo sigue yendo a `/entrar`**: esto solo mueve la decisión de sitio, no la cambia |
| 2 | `/legal/pendiente` | La página-aviso, con las cuatro variantes por `?seccion=` |
| 3 | Cabecera y mensaje principal | Aquí se abre la puerta: el anónimo deja de ir a `/entrar` y ve la bienvenida, con cabecera propia, titular, subtítulo, párrafo de apoyo, los dos accesos y el pie |
| 4 | Resto de bloques | Cómo funciona, diferenciadores, hueco de capturas y precios |
| 5 | Capturas | Las tres imágenes a 390px de viewport en `public/landing/`, hechas con las cuentas de prueba |

**Pruebas de navegador**, en `tests/bienvenida.spec.ts` (6, todas en verde):
- quien tiene sesión sigue yendo al feed, no a la bienvenida;
- el invitado sigue funcionando igual que hoy;
- y "Entrar como invitado" de la cabecera deja ver el feed;
- ningún enlace de la bienvenida está roto, **incluidos los cuatro del pie**;
- **no hay desplazamiento horizontal a 360px**;
- y una sexta que no estaba pedida: **las tres capturas cargan de verdad** y cada una tiene su
  descripción. La de enlaces rotos no lo vería, porque solo mira los `<a href>`.

**Los datos se quedan igual al seed**: esta pantalla no añade ni cambia ninguna fila, y se comprobó
contando las ocho tablas antes y después.

### Lo que se aprendió construyendo

- **Las capturas se toman contra `npm run build` + `npm run start`, nunca contra `npm run dev`**: el
  indicador de desarrollo de Next vive en un shadow root, no aparece en el DOM y se coló encima de
  la barra inferior en las tres primeras.
- **Captura de viewport, no de página entera con recorte**: la barra inferior es `position: fixed` y
  en una captura `fullPage` se pinta en mitad de la imagen, donde estaba el viewport.
- **La barra superior fija tapa lo que se desplaza hasta arriba**: para encuadrar algo hay que
  dejarle ~230px de margen por encima.

### Pendiente, anotado a propósito

**La fila 15 de la tabla de precios**: exportar a CSV las postulaciones de una búsqueda. Decidida
como la tercera función premium de empresa (`docs/producto.md`, "Modelo de negocio"), **sin
construir**, y por eso **fuera de la tabla**. Cuando exista, son dos ediciones de texto: añadir la
fila al bloque C y cambiar "dos cosas" por "tres cosas" en el aviso previo.

---

## 4. Riesgos conocidos

**Lo que puede leer mal una empresa**

- **"15 conversaciones al mes" como "15 mensajes al mes"**: parece un producto inservible. Lo cubre
  la negrita en "nuevas" dentro de la propia fila, más la letra pequeña.
- **"IVA incluido" la hace parecer un 21 % más cara**: una empresa deduce el IVA y está acostumbrada
  a precios sin IVA en software B2B. La decisión de enseñar 15 € está tomada; el riesgo se mitiga
  pegando la línea de 12,40 € al número grande, no al pie del bloque.
- **Creer que sin premium no puede publicar búsquedas, o que la verificación se compra**: las filas
  10 y 11 lo desactivan con una frase explícita. Si se recorta esa redacción, el miedo vuelve.
- **Leer "todavía no se puede contratar" como "esto está a medias"**: depende del tono. No ponerlo en
  un recuadro de alerta ámbar; una línea de letra pequeña bajo el precio basta.

**Lo que puede leer mal un formador**

- **Ver dos columnas y asumir que a él le tocará pagar.** Es el riesgo más caro, porque los
  formadores son el lado que hay que llenar primero. Lo cubren tres cosas a la vez: el "solo cuentas
  de empresa" de la cabecera de columna, los cuatro "Igual: los formadores no pagan" y la primera
  línea de la letra pequeña. **No quitar ninguna de las tres.**
- **Contar filas y pensar que el producto es de las empresas**: seis de las catorce son de empresa.
  Agrupar en tres bloques y empezar por lo común lo compensa; intercalarlas lo empeora.
- **Leer la fila 14 (empresa) y pensar que su propia lista de visitas es premium**: por eso la fila 8
  del bloque B lo dice literalmente y los bloques van separados.

**Legal, para cuando esto se publique en internet** (hoy corre solo en local, así que no hay
exposición)

- **La política de privacidad es obligatoria antes del registro** (arts. 13-14 del RGPD). Hay dos
  tratamientos que exigen explicarse: el registro y, sobre todo, **el registro de quién visita cada
  perfil**, ya señalado como riesgo en `docs/producto.md`. La página-aviso es honesta, pero no
  sustituye a la política.
- **Cookies**: las de hoy (sesión y modo invitado) son técnicamente necesarias y están exentas de
  consentimiento (art. 22.2 de la Ley 34/2002), así que **hoy no hace falta banner**. Si se añade
  analítica, sí.
- **Publicar un precio es publicidad**: anunciar 15 € sin poder contratarlo es legítimo si se dice
  con claridad que todavía no se puede y que es orientativo. Omitirlo entraría en omisión engañosa
  (arts. 5 y 7 de la Ley 3/1991). El aviso no es un adorno de honestidad: cumple esa función.
- **Términos de uso**: condición previa a habilitar el pago, junto con quién factura. El premium es
  para empresas, que no son consumidores a efectos del RDL 1/2007, así que no habría desistimiento
  de 14 días; aun así, enseñar el precio final con IVA evita discutir si un formador autónomo con
  empresa propia es o no consumidor.

**Técnico**

- Mover el `redirect("/entrar")` toca el layout que envuelve **todas** las pantallas con sesión: hay
  que comprobar que ninguna otra ruta se queda sin su redirección.
- Las tres capturas no existen todavía. Hay que tomarlas antes de poder maquetar el bloque 5 con
  contenido real.
