# FormaLink — Documento de producto

Última actualización: 2026-11-17

Este documento es la **única fuente de verdad** del producto. Si algo no está aquí, no está decidido.

## Visión

Una red social profesional centrada en **empresas de formación**. En lugar de un mercado laboral generalista con miles de empresas y millones de candidatos, FormaLink conecta a cada empresa de formación con **formadores y creadores de contenido de su especialidad**.

Ejemplo: una empresa como OffSec buscará instructores y autores de contenido de ciberseguridad, no de restauración de obras.

## Diferenciadores

1. **El sector es el eje**: cada empresa y profesional tiene sector, con color o icono propio; el feed y la búsqueda se filtran por él.
2. **Perfil de formador, no de empleado**: cursos impartidos y creados, modalidades (presencial, online, bootcamp), certificaciones y disponibilidad.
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
- **Nombre de la plataforma**: **FormaLink**.
- **Verificación**: se **verifican las empresas mediante el dominio de su correo**: la empresa se registra con un correo de su propio dominio (por ejemplo, `nombre@empresa.es`) que coincide con su web, y confirma ese correo con un enlace. No valen correos de proveedores gratuitos (Gmail, Outlook, Yahoo…). Las empresas verificadas muestran un distintivo. Las habilidades y certificaciones de los profesionales son declarativas por ahora.
- **Dominio que no coincide con la web**: la empresa **se registra igualmente, pero sin distintivo de verificación**. El distintivo aparece solo cuando confirma un correo cuyo dominio coincide con su web. No se bloquea el registro: una empresa sin verificar puede usar la plataforma, pero no disfruta de lo que depende de estar verificada (escribir a profesionales con los que no tiene conexión).
- **Contacto**: **mensajería interna** entre usuarios y **postulación** de los profesionales a las búsquedas que publican las empresas.
- **Permisos de mensajería**: las personas **conectadas** se escriben libremente. Una **empresa verificada** puede escribir a cualquier profesional, con un **límite de conversaciones nuevas al mes**: **15 en el plan gratuito** y **100 en el plan premium**. Las conversaciones con profesionales conectados o que se han postulado a sus búsquedas no cuentan para el límite.
- **Modelo de negocio**: **freemium para todos**, con funciones premium similares a las de LinkedIn.
  - **Precio provisional**: **15 €/mes** (cifra orientativa, por revisar con el especialista de modelo de negocio).
  - **Funciones premium decididas**: ver **quién ha visto tu perfil**; para empresas, **100 conversaciones nuevas al mes** en lugar de 15.
  - Otras funciones premium al estilo de LinkedIn: por proponer (especialista de modelo de negocio).
- **Mercado inicial**: **España, en español**. Conviene preparar el código para varios idiomas desde el principio.
- **Stack técnico**: Next.js + TypeScript + Tailwind + PostgreSQL + Prisma.

## Primera versión

**Aplicación real con base de datos y cuentas de usuario, que funciona en el ordenador del propietario.** No se publica en internet todavía. Todo lo que se crea se guarda en PostgreSQL.

### Qué incluye

| Área | Qué incluye |
|---|---|
| Cuentas | Registro e inicio de sesión con email y contraseña; tipo de cuenta: profesional o empresa |
| Perfil de profesional | Ver y editar: titular, sector, habilidades con nivel, certificaciones, cursos impartidos y creados, modalidades, disponibilidad |
| Perfil de empresa | Ver y editar: descripción, sectores, cursos, distintivo de verificación, alianzas, búsquedas abiertas |
| Feed | Crear y ver los 4 tipos de publicación; me gusta y comentarios; orden mixto (cronológico, relevancia y habilidades); filtro por sector |
| Relaciones | Seguir empresas; conexión mutua entre profesionales (enviar, aceptar, rechazar); seguimiento entre empresas |
| Alianzas | Una empresa propone una alianza a otra; si se acepta, aparece en ambos perfiles |
| Búsqueda | Profesionales por sector y habilidades, ordenados por encaje, con filtro opcional de encaje mínimo |
| Búsquedas publicadas | La empresa publica qué busca; el profesional ve su encaje y se postula; la empresa ve las postulaciones ordenadas por encaje |
| Mensajería | Conversaciones según los permisos decididos, con el límite de 15 o 100 conversaciones nuevas al mes; sin tiempo real (se actualiza al recargar o cada pocos segundos) |
| Planes | Gratuito y premium, asignados en los datos (sin pagos en esta versión). El premium activa el límite de 100 conversaciones y "quién ha visto tu perfil" |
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
- con **cuentas de prueba** (al menos una de empresa y una de profesional, y al menos una premium) documentadas en el README;
- con **fotos de perfil generadas con IA** para todos los profesionales y logotipos generados para las empresas, guardadas en el proyecto (`public/`). Deben ser de personas que no existen, con licencia que permita usarlas, y coherentes con la diversidad de los perfiles;
- con visitas al perfil de ejemplo, para que la lista de "quién ha visto tu perfil" no esté vacía.

### Si falta tiempo
Recortar en este orden y dejarlo para la siguiente fase:
1. comentarios del feed;
2. edición avanzada de perfiles (dejar los campos principales);
3. seguimiento entre empresas;
4. límite mensual de mensajes (dejar la regla escrita, sin aplicar);
5. lista de "quién ha visto tu perfil" (se siguen registrando las visitas).

**No se recorta:** cuentas, perfiles, feed, búsqueda, búsquedas con postulación, mensajería básica ni el flujo principal.

### Decisiones técnicas que propondrá el arquitecto
- Cómo tener PostgreSQL en el ordenador (instalación en Windows, Docker o una base gratuita en la nube).
- Librería de autenticación para Next.js.

## Hipótesis (por validar)

- Dos tipos de usuario: **empresa de formación** y **profesional** (formador o creador de contenido). Una misma persona puede ser ambas cosas si tiene su propia empresa.
- Las habilidades y los sectores serán una taxonomía controlada, con el sector como filtro principal. Los 4 sectores del lanzamiento son la primera versión de esa taxonomía.

## Riesgos identificados

- **Arranque en frío:** un feed social necesita actividad. Los datos iniciales lo cubren en esta versión; para el lanzamiento real hará falta un plan (marketing y crecimiento).
- **Alcance y plazo:** una red social completa en poco tiempo es ajustado. Se construye funcionalidad a funcionalidad y se recorta según la lista de arriba.
- **Freemium para profesionales:** los formadores y creadores atraen a las empresas; cobrarles pronto puede frenar su llegada. A revisar con el especialista de modelo de negocio.
- **Visitas al perfil y privacidad:** registrar quién ve cada perfil es un dato personal. En una fase posterior conviene ofrecer un modo de navegación privada, como LinkedIn (ver `rgpd-privacidad`).
- **Mensajería y spam:** permisos y límites necesarios (ver la skill `rgpd-privacidad`, apartado de contacto responsable).

## Preguntas abiertas

1. ¿Qué otras funciones premium, al estilo de LinkedIn? ¿El precio de 15 €/mes es igual para empresas y profesionales?
2. ¿Cómo funciona una alianza en detalle? (tipos: co-formación, distribución…)
3. ¿Cómo se consiguen las primeras empresas y profesionales reales?
