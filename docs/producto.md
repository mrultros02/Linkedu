# FormaLink — Documento de producto

Última actualización: 2026-11-25

Este documento es la **única fuente de verdad** del producto. Si algo no está aquí, no está decidido.

## Visión

Una red social profesional centrada en **empresas de formación**. En lugar de un mercado laboral generalista con miles de empresas y millones de candidatos, FormaLink conecta a cada empresa de formación con **formadores y creadores de contenido de su especialidad**.

Ejemplo: una empresa como OffSec buscará instructores y autores de contenido de ciberseguridad, no de restauración de obras.

## Diferenciadores

1. **El sector es el eje**: cada empresa y profesional tiene sector, con color o icono propio; el feed y la búsqueda se filtran por él.
2. **Perfil de formador, no de empleado**: cursos impartidos y creados, certificaciones y disponibilidad. La **modalidad** (presencial, online, bootcamp) **no es un dato del formador**: la decide quien pone el curso o la búsqueda, así que vive en los cursos de empresa y en las búsquedas publicadas.
3. **Empresas verificadas y alianzas** entre empresas, visibles en los perfiles.
4. **Indicador de encaje**: cada profesional recibe una puntuación según cuánto cumple lo que pide una empresa ("4 de 5 habilidades, le falta Terraform"), visible para la empresa y para el profesional.

## Decidido

- Es una red social profesional, con inspiración en LinkedIn pero acotada al ámbito de la formación.
- Los perfiles permiten indicar **habilidades**, igual que en LinkedIn.
- Las empresas de formación buscan profesionales según el sector al que se dedican.
- **Qué buscan las empresas**: **formadores e instructores** (imparten cursos, clases, bootcamps) y **creadores de contenido** (autores de cursos, materiales, laboratorios, exámenes). No es un portal de empleo general ni de alumnos.
- **Tipo de plataforma**: **red social completa** desde la primera versión: perfiles, publicaciones, feed, y seguidores o conexiones.
- **Sectores del lanzamiento**: **Ciberseguridad**, **Cloud y DevOps**, **Desarrollo de software** y **Datos e IA**.
- **Feed**: se pueden publicar:
  - publicaciones libres de texto e imagen (profesionales y empresas);
  - novedades de cursos (cursos nuevos de empresas, trabajos de creadores);
  - búsquedas de las empresas (lo que buscan aparece a los perfiles que encajan);
  - logros y certificaciones de los profesionales.
- **Orden del feed**: mezcla de tres factores, con una fórmula sencilla y explicable:
  - **cronológico**: lo reciente pesa más y pierde peso con los días;
  - **relevancia**: publicaciones del mismo sector del usuario y de las personas y empresas con las que se relaciona (conexiones y empresas seguidas);
  - **habilidades**: publicaciones que mencionan o requieren habilidades que el usuario tiene (por ejemplo, una búsqueda publicada en la que encaja).
  Los pesos concretos los propone el arquitecto y se ajustan probando con los datos iniciales.
- **Indicador de encaje**:
  - **Qué mide**: porcentaje de las habilidades requeridas por una empresa (en una búsqueda publicada o en los filtros de búsqueda) que tiene el profesional. Ejemplo: pide 5 y tiene 4 → 80 %.
  - **Se explica**: muestra qué habilidades coinciden y cuáles faltan.
  - **Ordena**: en la búsqueda, primero quien más encaja.
  - **Puede filtrar** (opcional para el usuario): "mostrar solo encaje del 60 % o más".
  - **Lo ve el profesional**: en cada búsqueda publicada, "encajas al 80 %".
  - No es una regla: no impide postularse ni contactar.
- **Relaciones**: a las **empresas se las sigue** (sin aceptación); entre **profesionales, conexión mutua** (la otra persona acepta), como en LinkedIn.
- **Relación entre empresas**: las empresas pueden **seguirse** entre sí y establecer **alianzas**: proponer colaboraciones y mostrar a sus socios en el perfil.
- **Primera pantalla sin sesión**: la **página de bienvenida** en `/` (decidido el 2026-11-25; antes era directamente el inicio de sesión). Explica qué es FormaLink a los dos públicos y ofrece tres puertas: "Entrar", "Crear cuenta" y "Entrar como invitado". `/entrar` sigue existiendo, con su enlace de invitado debajo, pero ya no es lo primero que se ve.
  - Lleva **cabecera propia**, sin la barra superior ni la inferior, y **dos accesos del mismo peso** (empresa y formador/a), porque ninguno de los dos públicos es secundario.
  - **No promete nada que no funcione** y no usa testimonios, cifras de usuarios ni logos de clientes. Lo decidido, los textos y la tabla de precios están en `docs/landing.md`.
  - La **tabla de precios** enseña hoy **dos** diferencias de premium, no tres: exportar a CSV está decidido pero sin construir, así que no se nombra. Avisa de que **todavía no se puede contratar** el premium y de que el precio es orientativo.
  - Los enlaces legales del pie (Contacto, Privacidad, Términos de uso, Cookies) van a una **página-aviso** `/legal/pendiente`: esos contenidos no existen todavía y se dice con claridad.
- **Modo invitado**: puede **ver** el feed, los **perfiles públicos** y las búsquedas. **No puede** dar me gusta, comentar, conectar, seguir, escribir ni postularse: al intentarlo se le invita a crear cuenta. **No ve datos de contacto** (correo, teléfono ni web de contacto directo).
- **Buscador global** en la barra superior, con un **desplegable de sector** (Todos + los 4 sectores). El sector elegido **filtra el feed y la búsqueda** a la vez. Las pastillas de color como forma de *elegir* sector se quedan solo en el registro; el sector sigue identificando con color, icono y nombre a cada publicación y cada perfil.
- **Qué busca el buscador**: `/buscar` tiene **dos pestañas**, porque las dos partes del producto se buscan de formas distintas:
  - **Formadores** (la de siempre, la que sale por defecto): texto libre por **nombre y titular**, **habilidades con casillas** de la taxonomía y **encaje mínimo**. Las habilidades se eligen de una lista cerrada porque son las que alimentan el encaje.
  - **Empresas** (para que un formador encuentre con quién trabajar): texto libre por **nombre y descripción**, filtro de **solo verificadas**, y cada resultado dice **cuántas búsquedas abiertas** tiene. Primero las que tienen búsquedas abiertas: es donde se puede postular hoy. **No hay encaje**: a una empresa no se le exigen habilidades.
  - El **sector** de la barra superior filtra las dos pestañas. Al cambiar de pestaña se conservan el sector y el texto, y se sueltan los filtros propios de la otra.
- **Orden y filtros de la búsqueda**: primero quien más encaja y, a igual encaje, por orden alfabético (así la lista no cambia de un refresco a otro). El **encaje mínimo** es opcional y solo tiene efecto si se ha exigido alguna habilidad: sin exigencias no hay porcentaje que comparar. Un perfil **no aparece en la búsqueda de su propio dueño**.
- **La portada es el feed social**: publicaciones de profesionales y empresas **mezcladas**, con los 4 tipos (publicaciones libres, logros, novedades de curso y búsquedas) y el orden mixto acordado. Las **búsquedas son un tipo más**, no el contenido principal.
- **Portada en tres columnas**:
  - **izquierda**: tarjeta de mi perfil — foto o iniciales, nombre, titular, sector, número de conexiones y, si soy premium, las visitas a mi perfil. Para el invitado, esta columna **invita a registrarse**;
  - **centro**: cuadro **"¿Qué quieres compartir?"** y el feed;
  - **derecha**: **sugerencias de mi sector** — formadores para conectar, empresas para seguir y búsquedas en las que encajo, con su porcentaje.
  - En **móvil**, una sola columna con la **barra inferior** de navegación.
- **Nombre de la plataforma**: **FormaLink**.
- **Verificación**: se **verifican las empresas mediante el dominio de su correo**: la empresa se registra con un correo de su propio dominio (por ejemplo, `nombre@empresa.es`) que coincide con su web, y confirma ese correo con un enlace. No valen correos de proveedores gratuitos (Gmail, Outlook, Yahoo…). Las empresas verificadas muestran un distintivo. Las habilidades y certificaciones de los profesionales son declarativas por ahora.
- **Dominio que no coincide con la web**: la empresa **se registra igualmente, pero sin distintivo de verificación**. El distintivo aparece solo cuando confirma un correo cuyo dominio coincide con su web. No se bloquea el registro: una empresa sin verificar puede usar la plataforma, pero no disfruta de lo que depende de estar verificada (escribir a profesionales con los que no tiene conexión).
- **El distintivo se retira si deja de ser cierto**: si una empresa edita su web y el dominio de su correo ya no coincide con ella, **pierde el distintivo de verificación** en ese momento, y se le avisa antes de guardar. Lo recupera confirmando un correo del dominio nuevo. Sin esto bastaría con verificarse con un dominio y cambiar después la web a otro.
- **Contacto**: **mensajería interna** entre usuarios y **postulación** de los profesionales a las búsquedas que publican las empresas.
- **Permisos de mensajería**: las personas **conectadas** se escriben libremente. Una **empresa verificada** puede escribir a cualquier profesional, con un **límite de conversaciones nuevas al mes**: **15 en el plan gratuito** y **100 en el plan premium**. Las conversaciones con profesionales conectados o que se han postulado a sus búsquedas no cuentan para el límite.
- **Quién puede escribir a quién** (la tabla completa, decidida al construir la mensajería):

  | Quien escribe | A quién | Cuándo puede |
  |---|---|---|
  | Profesional | Profesional | Si hay **conexión aceptada** |
  | Empresa **verificada** | Profesional | **Siempre**, con el límite mensual |
  | Empresa **sin verificar** | Profesional | Solo si ese profesional **se ha postulado** a una de sus búsquedas |
  | Profesional | Empresa | Si **la sigue** o **se ha postulado** a una de sus búsquedas |
  | Empresa | Empresa | Si hay **alianza aceptada** o **la sigue** |
  | Cualquiera | Quien ya le escribió | **Responder siempre se puede**, dentro de una conversación que ya existe |

  El **invitado** no escribe ni responde: se le invita a crear cuenta.
- **Qué cuenta para el límite mensual**: solo las conversaciones **nuevas que inicia una empresa** con un profesional **sin relación previa**. No cuentan las que abre con quien **sigue a la empresa** o **se ha postulado** a una de sus búsquedas (es la lectura de "profesionales conectados" para una empresa: entre empresa y profesional no existe la conexión mutua, que es cosa de dos profesionales). Tampoco cuentan las conversaciones entre dos empresas, que ya exigen alianza o seguimiento. Se cuenta por **mes natural**, y se decide **al crear la conversación**: no se recalcula después.
- **El feed destaca las búsquedas en las que encajas**: una búsqueda abierta se tiñe de verde suave **solo si quien la mira es un profesional con sesión y su encaje llega al 50 % o más**. Por debajo del umbral, o cuando no hay encaje que calcular, la tarjeta es normal. **Nunca se usa rojo ni ámbar**: el color marca la presencia de encaje, jamás su falta, porque un formador no tiene que ver su feed teñido de advertencias.
  - **Las empresas y los invitados ven siempre el fondo normal**: para ellos ese verde no podría significar nada.
  - **El porcentaje y la barra se ven siempre**, encaje alto o bajo, para que el color no sea nunca la única señal.
  - Aparte del fondo, **toda publicación de una empresa lleva una franja verde a la izquierda** y las de personas no: dice quién publica, no cuánto encajas. Son dos señales distintas.
- **Cada búsqueda tiene su propia pantalla**, con lo que pide, quién la publica, el encaje de quien la mira y el botón de postularse. Se llega desde el feed y desde el perfil de la empresa, donde cada búsqueda abierta es clicable. Es **la misma dirección para todos**, con dos lecturas: la empresa que la publicó ve ahí **sus postulaciones**; cualquier otra persona ve **la búsqueda y el botón de postularse**. Así el enlace que comparte una empresa le sirve a quien lo recibe.
- **Publicar una búsqueda** (decidido el 2026-11-25): la empresa la publica con **título, texto, modalidad y habilidades exigidas**. El resto se decide solo:
  - **No hace falta estar verificada**: el distintivo decide a quién puedes escribir, no si puedes publicar.
  - **Nace ABIERTA**, sin borradores: una búsqueda que nadie ve no sirve de nada.
  - **El sector se hereda de la empresa**, no se deduce de las habilidades (alguna, como Linux, está en dos sectores, y el sector decide quién ve la búsqueda en sus sugerencias). Si la empresa tiene varios sectores, elige entre los suyos.
  - **Entre 1 y 8 habilidades**, de la taxonomía de ese sector. El mínimo, porque sin habilidades no hay encaje que calcular; el máximo, porque el encaje se explica diciendo qué falta y sobre 15 habilidades esa frase no explica nada.
  - **El texto de la publicación del feed es la propia descripción**: la tarjeta ya enseña el título aparte.
  - **Sin límite de búsquedas abiertas**, también en el plan gratuito: no es ninguna de las tres funciones premium.
- **Cerrar una búsqueda**: la empresa puede cerrarla, y **no se puede reabrir** — es coherente con que las decisiones sobre postulaciones se deshagan solo "mientras no cierre la búsqueda". Una búsqueda **cerrada** no admite postulaciones (comprobado en el servidor, no solo escondiendo el botón), no sale en el perfil de la empresa ni en las sugerencias, **no se tiñe de verde** (el verde invita a postularse) y se ve "Cerrada" en el feed y en su pantalla. Las postulaciones que ya tenía se quedan como están. **Editar una búsqueda sigue fuera** (recorte 4).
- **Qué hace la empresa con una postulación**: puede **aceptarla** o **descartarla**, y puede **deshacer** su decisión mientras no cierre la búsqueda. Son cuatro estados: *enviada* (recién llegada), *vista* (la empresa ya la ha abierto), *aceptada* y *descartada*.
  - **El profesional ve en qué estado está la suya**, en su pantalla "Mis postulaciones" y en la propia búsqueda del feed. Saber que te han descartado es peor que no saberlo solo si no te lo dicen: sin estado, la persona se queda esperando.
  - En pantalla se dice **"descartar"**, no "rechazar": describe lo mismo con menos dureza para quien lo lee en su propia ficha.
  - Aceptar **no** crea la conversación ni cierra la búsqueda: son pasos aparte que decide la empresa.
- **Modelo de negocio** (decidido el 2026-11-19): **el premium es solo para las cuentas de empresa**. Para un formador o creador de contenido, FormaLink es **gratis entero**: no existe plan de pago para profesionales.
  - **Por qué**: los formadores son la oferta, y sin ellos la empresa no tiene a quién buscar. Cobrarles pronto frena el lado que hay que llenar primero, y su única función de pago habría sido la lista de visitas, que en una red recién nacida tiene dos o tres nombres.
  - **Precio de la empresa**: **15 €/mes con el IVA incluido** (base de 12,40 € + 21 % de IVA), **por cuenta y mes**. El número grande que se enseña es el de 15 € y la base va en letra pequeña: frente a consumidores, el art. 60 del RDL 1/2007 obliga a informar del precio final completo también en publicidad. No se dice "desde 15 €" (no hay escala de planes) ni "por usuario" (una empresa es una cuenta).
  - **Funciones premium de la empresa**, las tres y no más: la **lista** de quién ha visto su perfil, **100 conversaciones nuevas al mes** en lugar de 15, y **exportar a CSV las postulaciones** de una búsqueda.
  - **Descartado a propósito**: vender el distintivo de verificación, pagar por aparecer antes en la búsqueda y cobrar por la navegación privada. Las tres rompen lo que hace creíble el encaje o la verificación, que es lo único que distingue a FormaLink.
- **"Quién ha visto tu perfil"**: **el número de visitas lo ve cualquier cuenta** en su tarjeta de la portada. La **lista** de quién ha entrado y cuándo la ve **cualquier profesional** (es gratis para él) y **solo la empresa premium**. Al pulsar el número, una **empresa** gratuita llega a la pantalla que le explica qué gana con premium; un profesional llega a su lista. Las visitas de quien entra como invitado no se registran, porque no hay nombre que guardar.
- **Resumen de la tarjeta de una empresa**: bajo sus sectores, dos filas con lo que ha pasado en su perfil y lo que tiene esperando respuesta — **visitas a tu perfil** (lleva a la lista) y **postulaciones recibidas** (lleva a sus búsquedas). **Pendiente** es quien espera respuesta: una postulación cuenta como pendiente hasta que se acepta o se descarta, aunque la empresa ya la haya abierto. Si hay pendientes, el número destaca.
- **Mercado inicial**: **España, en español**. Conviene preparar el código para varios idiomas desde el principio.
- **Stack técnico**: Next.js + TypeScript + Tailwind + PostgreSQL + Prisma.

## Primera versión

**Aplicación real con base de datos y cuentas de usuario, que funciona en el ordenador del propietario.** No se publica en internet todavía. Todo lo que se crea se guarda en PostgreSQL.

### Qué incluye

| Área | Qué incluye |
|---|---|
| Cuentas | Registro e inicio de sesión con email y contraseña; tipo de cuenta: profesional o empresa |
| Perfil de profesional | Ver y editar: titular, sector, habilidades con nivel, certificaciones, cursos impartidos y creados, disponibilidad |
| Perfil de empresa | Ver y editar: descripción, sectores, cursos, distintivo de verificación, alianzas, búsquedas abiertas |
| Feed | Es la **portada**. Crear y ver los 4 tipos de publicación mezclados; me gusta y comentarios; orden mixto (cronológico, relevancia y habilidades); filtro por sector desde el buscador de la barra superior |
| Portada | Tres columnas: mi perfil, compositor y feed, sugerencias de mi sector. Una columna y barra inferior en móvil |
| Bienvenida | Pantalla de `/` para quien llega sin cuenta ni modo invitado: qué es FormaLink por lado, diferenciadores, tres capturas de la propia aplicación, precios y pie. Ver `docs/landing.md` |
| Invitado | Ver feed, perfiles públicos y búsquedas sin cuenta. Toda acción (me gusta, comentar, conectar, seguir, escribir, postularse) invita a registrarse. Sin datos de contacto |
| Relaciones | Seguir empresas; conexión mutua entre profesionales (enviar, aceptar, rechazar); seguimiento entre empresas |
| Alianzas | Una empresa propone una alianza a otra; si se acepta, aparece en ambos perfiles |
| Búsqueda | Dos pestañas: profesionales por sector y habilidades, ordenados por encaje y con filtro opcional de encaje mínimo; y empresas por sector, con filtro de verificadas y su número de búsquedas abiertas |
| Búsquedas publicadas | La empresa publica qué busca (título, texto, modalidad y de 1 a 8 habilidades) y puede cerrarla; el profesional ve su encaje y se postula; la empresa ve las postulaciones ordenadas por encaje |
| Mensajería | Conversaciones según los permisos decididos, con el límite de 15 o 100 conversaciones nuevas al mes; sin tiempo real (se actualiza al recargar o cada pocos segundos) |
| Planes | Gratuito y premium, asignados en los datos (sin pagos en esta versión). El premium es **solo de empresa** y activa el límite de 100 conversaciones, la lista de "quién ha visto tu perfil" y la exportación a CSV de las postulaciones. Un profesional no tiene plan de pago |
| Visitas al perfil | Se registra quién visita cada perfil; las cuentas premium ven la lista |
| Fotos de perfil | Los perfiles de los datos iniciales tienen foto generada con IA; los usuarios nuevos ven sus iniciales hasta que exista la subida de imágenes |
| Verificación | Por dominio de correo: confirmación con enlace y comprobación de que el dominio coincide con la web de la empresa. En local, el correo de confirmación se muestra en la consola o en un buzón de pruebas, sin envío real |

### Qué no incluye (siguiente fase)
- Publicación en internet (hosting y dominio).
- Subida de imágenes por parte de los usuarios (el campo de foto ya existe en la base de datos para añadirla después).
- Mensajería en tiempo real, notificaciones, panel de administración, pagos y planes premium.
- Envío real de correos (se simula en local).

### Flujo principal
Es el recorrido que tiene que funcionar siempre, de principio a fin:
1. Una empresa inicia sesión y ve el feed de su sector.
2. Busca un formador por sector y habilidades.
3. Abre su perfil y le escribe.
4. El formador inicia sesión, ve la búsqueda publicada de la empresa y se postula.
5. La empresa ve la postulación.

### Datos iniciales
La base de datos se rellena con un script (`prisma/seed.ts`) para que la plataforma no se vea vacía:
- unas 4 empresas, 12 profesionales, 20 publicaciones, 5 búsquedas publicadas, y algunas conexiones, alianzas y conversaciones;
- repartidos en los 4 sectores y coherentes entre sí;
- todo **ficticio**: ni personas ni empresas reales. Las tecnologías y certificaciones sí pueden ser reales (Kubernetes, OSCP…);
- con **cuentas de prueba** documentadas en `docs/estado.md`, una de cada caso que haya que poder enseñar:
  - **NébulaSec Academy**: empresa **verificada y premium** — ve la lista de quién ha visto su perfil y tiene 100 conversaciones nuevas al mes;
  - **CloudForge Training** y **DataMind Academy**: empresas verificadas y **gratuitas** — ven el número de visitas pero no la lista, y tienen 15 conversaciones al mes;
  - **CodeCrafters School**: empresa **sin verificar**, para el caso de la que no luce distintivo;
  - **Lucía Fernández Prada** y **Mateo Herrera Solís**: los dos profesionales documentados, los dos **gratuitos** (no hay otra cosa para un formador). Lucía **tiene visitas** en su perfil y Mateo **ninguna**: así se puede enseñar tanto la lista como el estado vacío;
- con **fotos de perfil generadas con IA** para todos los profesionales y logotipos generados para las empresas, guardadas en el proyecto (`public/`). Deben ser de personas que no existen, con licencia que permita usarlas, y coherentes con la diversidad de los perfiles;
- con visitas al perfil de ejemplo, para que la lista de "quién ha visto tu perfil" no esté vacía.

### Si falta tiempo
Recortar en este orden y dejarlo para la siguiente fase:
1. **alianzas editables** (proponer y aceptar alianzas; se siguen mostrando las de los datos iniciales);
2. **visitas al perfil** y la lista de "quién ha visto tu perfil" (se siguen registrando);
3. comentarios del feed;
4. edición avanzada de perfiles (dejar los campos principales);
5. seguimiento entre empresas;
6. límite mensual de mensajes (dejar la regla escrita, sin aplicar).

**No se recorta:** cuentas, perfiles, **el feed con sus 4 tipos**, el modo invitado, la búsqueda, las búsquedas con postulación, la mensajería básica ni el flujo principal.

El feed necesita los 4 tipos: es la portada y lo que da sensación de red social viva. Antes de simplificar el feed se recortan las alianzas editables y las visitas al perfil.

### Decisiones técnicas que propondrá el arquitecto
- Cómo tener PostgreSQL en el ordenador (instalación en Windows, Docker o una base gratuita en la nube).
- Librería de autenticación para Next.js.

## Hipótesis (por validar)

- Dos tipos de usuario: **empresa de formación** y **profesional** (formador o creador de contenido). Una misma persona puede ser ambas cosas si tiene su propia empresa.
- Las habilidades y los sectores serán una taxonomía controlada, con el sector como filtro principal. Los 4 sectores del lanzamiento son la primera versión de esa taxonomía.

## Riesgos identificados

- **Arranque en frío:** un feed social necesita actividad. Los datos iniciales lo cubren en esta versión; para el lanzamiento real hará falta un plan (marketing y crecimiento).
- **Alcance y plazo:** una red social completa en poco tiempo es ajustado. Se construye funcionalidad a funcionalidad y se recorta según la lista de arriba.
- ~~**Freemium para profesionales**~~ — **resuelto el 2026-11-19**: no se les cobra nada. El premium es solo de empresa (ver "Modelo de negocio").
- **Visitas al perfil y privacidad:** registrar quién ve cada perfil es un dato personal. En una fase posterior conviene ofrecer un modo de navegación privada, como LinkedIn (ver `rgpd-privacidad`).
- **Mensajería y spam:** permisos y límites necesarios (ver la skill `rgpd-privacidad`, apartado de contacto responsable).

## Preguntas abiertas

1. ~~¿Qué otras funciones premium? ¿El precio de 15 €/mes es igual para empresas y profesionales?~~ — **respondida el 2026-11-19**: una sola función premium más (exportar postulaciones a CSV) y ningún precio para profesionales, porque no pagan. Ver "Modelo de negocio".
2. ¿Cómo funciona una alianza en detalle? (tipos: co-formación, distribución…)
3. ¿Cómo se consiguen las primeras empresas y profesionales reales?
