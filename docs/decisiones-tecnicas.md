# Decisiones técnicas

Última actualización: 2026-11-26

Decisiones del proyecto base de la primera versión. Las de producto están en `docs/producto.md`; las visuales, en `docs/guia-visual.md`.

## Versiones fijadas

Se fijan **versiones exactas** (`.npmrc` con `save-exact=true`) y se comitea `package-lock.json`.

| Paquete | Versión | Motivo |
|---|---|---|
| next | 16.4.6 | Última estable |
| react / react-dom | 19.3.1 | La que exige Next 16 |
| typescript | 6.0.3 | **No 7.0.2**: `typescript-eslint` declara `typescript <6.1.0`, así que con TS 7 se pierde el linter con tipos |
| tailwindcss | 4.3.5 | v4: sin `tailwind.config.ts`, los tokens van en CSS con `@theme` |
| prisma / @prisma/client | 7.10.1 | **No 8**: el `latest` de npm es `8.0.0-rc.34`, una versión candidata |
| @prisma/adapter-pg + pg | 7.10.1 / 8.23.1 | En Prisma 7 el adaptador es obligatorio; `pg` es JavaScript puro |
| better-auth | 1.7.25 | Autenticación |
| zod | 4.6.7 | Validación |
| vitest + vite | 5.1.0 + 8.3.8 | Vitest 5 exige vite ≥6.4 como peer |
| @playwright/test | 1.65.1 | Pruebas de extremo a extremo |
| eslint + eslint-config-next | 10.15.0 + 16.4.6 | `eslint-config-next` acepta ESLint ≥9 |

Node 26.13 es compatible con todo. Ningún paquete necesita compilación nativa.

## Base de datos: PostgreSQL 18.6 en un contenedor

Elegido frente a instalarlo con `pacman` porque en Arch (rolling release) un `pacman -Syu` puede subir de versión mayor y dejar el cluster sin arrancar hasta hacer `pg_upgrade`. Con contenedor la versión queda fijada y la base se borra y recrea en segundos.

- **Puerto 5433** en el equipo, no el 5432: ese lo ocupa otro proyecto (`vainted-postgres`).
- El volumen se monta en `/var/lib/postgresql`, **no** en `/var/lib/postgresql/data`: en PostgreSQL 18 la imagen oficial cambió la ruta de los datos. Con la ruta antigua se pierden.
- Un único archivo de entorno, `.env.local`, que es el que carga Next de serie. `prisma7.config.ts` lo lee con `dotenv` porque la CLI de Prisma no lo hace sola.

## Autenticación: Better Auth

Lucia está deprecada desde 2025 y Auth.js/NextAuth v5 está en mantenimiento. Better Auth es el sucesor activo, con adaptador de Prisma, email y contraseña nativos, y sesiones en base de datos (mejor para RGPD que un token opaco).

Queda **fuera** de la librería, en `src/server/`, con validación Zod y pruebas de acceso denegado:

- verificación por dominio de correo y lista de proveedores gratuitos excluidos;
- permisos de mensajería y límite de 15 / 100 conversaciones nuevas al mes;
- "quién ha visto tu perfil" según el plan.

## Orden del feed

```
puntuación = 0,45 × recencia + 0,35 × relevancia + 0,20 × habilidades
```

- `recencia = 1 / (1 + díasDeAntigüedad / 3)` → hoy 1,0 · 3 días 0,5 · 10 días 0,23.
- `relevancia = min(1; 0,6 × mismoSector + 0,5 × autorRelacionado)`.
- `habilidades = habilidadesCoincidentes / habilidadesExigidas` — el **mismo cálculo** que el indicador de encaje, para que el feed y el "encajas al 80 %" nunca se contradigan.

Los tres pesos viven en un solo archivo para poder ajustarlos probando con los datos iniciales.

## Cambios respecto al plan inicial, descubiertos al construir

1. **Tailwind se integra con `@tailwindcss/turbopack`**, no con `@tailwindcss/postcss`. No hay `postcss.config.mjs`: la plantilla oficial de Next 16 lo configura como regla de Turbopack en `next.config.ts`.
2. **No hizo falta el apaño de Prisma con Turbopack.** El plan preveía forzar el generador antiguo `prisma-client-js` sin `output` para evitar el error `Cannot find module '.prisma/client/default'`. Con el generador moderno (`prisma-client` con `output = "../src/generated/prisma"`) más `serverExternalPackages: ["@prisma/client", "pg"]`, la lectura desde un Server Component funciona en desarrollo y en producción. Comprobado.
3. **`cacheComponents` desactivado.** La plantilla de Next 16 lo trae activado, y obliga a envolver en `<Suspense>` o marcar como cacheada cada lectura de base de datos: en desarrollo pasa, pero `npm run build` falla. En LinkEdu casi todo es dinámico y por usuario (feed, perfiles, mensajes), así que no aporta.
4. **Las páginas con datos necesitan ser dinámicas.** Sin `cacheComponents`, Next prerenderiza en la compilación y los datos quedarían congelados. Las pantallas con sesión lo serán solas (leen la cookie); una página pública con datos necesita `export const dynamic = "force-dynamic"`.
5. **`prisma init` añade cosas no pedidas**: descarga *skills* de terceros a `.claude/skills/`, `.agents/` y `.windsurf/`, crea un `skills-lock.json` y un `.env` con credenciales de ejemplo. Se han eliminado. Varias de esas skills empujan a Prisma 8 y a la base de datos en la nube de Prisma, en contra de lo decidido aquí.

## Autenticación: detalles de la implementación

- **El esquema de las tablas de Better Auth se obtuvo de la versión instalada**, no de la documentación: su CLI oficial (`@better-auth/cli`) va por detrás (1.4.21 frente a la librería 1.7.25) y habría generado tablas desparejadas. Si hay que regenerarlo tras actualizar Better Auth, se saca con `getAuthTables()` de `better-auth/db` pasándole `opcionesAuth`.
- **`tipoCuenta` y `plan` son `String`, no `enum` de Prisma.** Better Auth los gestiona como `additionalFields` de tipo `"string"` y un enum podría romper el adaptador. El valor cerrado se garantiza validando con Zod en el servidor (`src/schemas/cuentas.ts`).
- **La tabla de usuarios se llama `user`**, que es palabra reservada en PostgreSQL. Prisma la entrecomilla sola; en consultas a mano hay que escribir `SELECT * FROM "user";`.
- **No se exige verificar el correo para entrar.** Una empresa sin verificar puede usar la plataforma, pero no luce distintivo ni puede escribir a desconocidos (`docs/producto.md`).

## Trampas de Prisma 7 encontradas al construir

- **`prisma migrate dev` ya NO regenera el cliente.** Esto provocó que Better Auth diera "faltan las tablas user, session, account, verification" cuando sí existían. Por eso `npm run db:migrate` encadena `prisma generate`, `db:reset` también, y hay un `postinstall` que lo hace al instalar. Si alguna vez vuelve a aparecer un error de "tabla que falta" y la tabla está en la base de datos, el cliente generado está obsoleto: `npx prisma generate`.
- **Tras una migración hay que reiniciar `npm run dev`.** El servidor que ya estaba en marcha se queda con el cliente de Prisma viejo cargado en memoria, aunque el archivo generado ya esté al día: recompilar al guardar no lo recarga. Pasó al quitar `modalidades`: el registro de profesional fallaba contra el servidor antiguo y pasaba contra uno recién arrancado.
- **Y no solo tras una migración.** Lo mismo ha pasado con un cambio en un componente (`SelectorSector`): el servidor seguía sirviendo la versión anterior y las pastillas de sector salían sin marcar. **Regla práctica**: si una prueba de navegador falla por algo que acabas de cambiar y el HTML parece de la versión anterior, reinicia el servidor antes de buscar el error en el código.
- **El seed se ejecuta con `tsx` y las importaciones se evalúan antes que `dotenv`.** `npm run db:seed` funciona porque `prisma7.config.ts` carga el entorno antes; ejecutando `tsx prisma/seed.ts` a pelo hay que pasar `DATABASE_URL` por delante del comando.

## Búsqueda con encaje (`/buscar`)

- **Los filtros viven en la URL, no en estado de cliente**: `?sector=&q=&habilidad=…&habilidad=…&encajeMin=&pagina=`. El panel de filtros es un **formulario GET** normal, así que funciona sin JavaScript, el servidor lee los filtros de una vez, el enlace se puede compartir y la paginación los conserva sola. Las habilidades viajan como **parámetro repetido** con su `codigo` (estable y legible), no con su id.
- **El encaje se calcula en memoria, no en SQL**, porque no está guardado (ver más abajo): se traen hasta **200 perfiles** que cumplen los filtros duros (visibilidad, sector, texto), se puntúan y se ordenan. Es el mismo planteamiento que `VENTANA.maximo` en el feed. Con los datos iniciales (12 profesionales) no se roza; si algún día se rozara, el resultado lo dice con `topeAlcanzado` y la pantalla avisa en vez de mentir.
- **Las habilidades del profesional se traen todas, sin `take`.** Acotarlas daría un porcentaje falso, que es justo lo que no puede pasar: el encaje compara contra todas.
- **Los códigos de habilidad de la URL se resuelven contra la taxonomía** (`resolverHabilidades`) antes de calcular nada. Sin eso, un `?habilidad=inventada` entraría en el denominador y hundiría el encaje de todo el mundo. El `encajeMin` solo acepta las opciones del desplegable: un `?encajeMin=37` se ignora, igual que un sector inventado.
- **Visibilidad del perfil en los resultados** (skill `rgpd-privacidad`): `PUBLICO` lo ve cualquiera; `SOLO_EMPRESAS_VERIFICADAS`, solo una cuenta de empresa con el distintivo; **`PRIVADO` no aparece nunca, ni para su dueño** (a su propio perfil llega por "Mi perfil"). La consulta tampoco selecciona el correo: en la búsqueda no hay datos de contacto que ocultar porque no se piden.
- **Quien busca no se encuentra a sí mismo.** En el flujo principal busca una empresa, y a un profesional su propia ficha solo le estorba.
- **Las fichas de resultado no llevan botón "Escribir"**, por lo mismo que la vista de perfil: la mensajería todavía no existe y un enlace que da 404 es peor que su ausencia.
- Dos componentes se han generalizado al aparecer el segundo caso de uso, en vez de duplicarlos:
  - **`Paginacion`** pasa de `components/feed/` a `components/ui/` y recibe una función `href`: el feed arrastra el sector, la búsqueda arrastra además texto, habilidades y encaje mínimo.
  - **`IndicadorEncaje`** gana una prop `voz`: en el feed el encaje es del propio lector ("encajas al 80 %, te falta Terraform") y en la búsqueda es de otra persona ("encaja al 80 %, le falta Terraform"). Mismo cálculo y mismo componente; solo cambia el texto.

## Trampa de Tailwind 4: variante nombrada contra variante arbitraria

La portada declaraba las columnas con **dos variantes sobre la misma propiedad**:

```
lg:grid-cols-[240px_minmax(0,1fr)]  min-[1180px]:grid-cols-[240px_minmax(0,1fr)_300px]
```

Tailwind 4 **genera las variantes nombradas (`lg:`) después de las arbitrarias (`min-[1180px]:`)**, así que a cualquier ancho ≥1180px ganaba la de dos columnas por orden del CSS, no por especificidad. Resultado: la tercera columna no existía nunca; sus tarjetas caían a la fila siguiente, a 240px de ancho, **ni siquiera en una pantalla de 1900px**. Se descubrió midiendo con el navegador, no leyendo el CSS.

Regla: **una sola variante por propiedad en un mismo elemento**, y preferir las nombradas. Si hace falta un ancho que no existe (`min-[1180px]`), no mezclarlo con `lg:` en la misma propiedad.

La prueba de navegador que existía no lo detectó porque solo comprobaba que el texto de la columna *se viera*. Las pruebas de maquetación ahora comprueban **posición y ancho** (`boundingBox`), no visibilidad.

## La modalidad no es un dato del formador

`PRESENCIAL | ONLINE | BOOTCAMP` vive en `Curso` y en `Busqueda`, nunca en `PerfilProfesional`: la modalidad la decide quien pone el curso o publica la búsqueda, no quien lo imparte (`docs/producto.md`). La columna `modalidades` del perfil se eliminó en la migración `20261118120000_quitar_modalidades_del_perfil`. El nombre para la interfaz se saca de `src/lib/modalidades.ts`, que antes estaba copiado en tres componentes.

## Mensajería

- **La regla de "quién puede escribir a quién" es una función pura** (`src/lib/mensajeria-permisos.ts`): recibe los hechos ya consultados y decide. Así la parte delicada se prueba entera sin base de datos y la tabla de `docs/producto.md` está escrita en un solo sitio. Quien reúne los hechos (conexión, seguimiento, postulación, alianza) es `src/server/mensajeria/contacto.ts`.
- **Las dos reglas que el modelo dejaba al código, ya aplicadas**:
  - *Una sola conversación por pareja*: `abrirConversacion` busca primero si ya existe y lleva a esa. No hay restricción en la base de datos porque la mensajería está modelada con tabla de participantes, reutilizable para grupos.
  - *`cuentaParaLimite` se decide al crear y no se recalcula*: lo fija `comprobarContacto` en ese momento.
- **El límite mensual se comprueba antes de pintar el botón**, no solo al pulsarlo: el perfil de un desconocido enseña "has llegado a tu límite de 15…" en lugar de un botón que iba a fallar. La server action lo vuelve a comprobar igualmente.
- **El cupo se cuenta por mes natural** (`creadoEn >= date_trunc('month')`), con el índice `(iniciadaPorEmpresaId, creadoEn)` que ya tenía el esquema. **Ojo con las pruebas**: los datos iniciales ya gastan una conversación del cupo de NébulaSec, así que una prueba del límite tiene que *contar lo que ya hay*, no suponer que empieza a cero.
- **Sin tiempo real** (`docs/producto.md`): el hilo se refresca con un `router.refresh()` cada 5 s desde un componente de cliente mínimo, que se para cuando la pestaña no está visible. No hay WebSocket ni sondeo de API.
- **El aviso de sin leer se corrige solo.** Al abrir un hilo, el layout (y su número) ya se habían renderizado, así que el aviso sigue marcando lo que acabas de leer. No se puede revalidar durante el render; se arregla solo en cuanto el `router.refresh()` del hilo vuelve a pedir la ruta, que incluye el layout: como mucho 5 segundos, o al navegar.
- **El número de conversaciones sin leer se cuenta en el layout** (`src/app/(app)/layout.tsx`), no en cada pantalla: la barra superior lo necesita en todas, y así ninguna se olvida de pasarlo.
- **Una conversación ajena da 404, no 403**: `obtenerConversacion` filtra por participante, así que un id de otra persona ni siquiera revela que esa conversación exista.

## Postulaciones de la empresa

- **La visibilidad del perfil no se aplica aquí**, a diferencia de la búsqueda y las sugerencias: quien se postula se está presentando a esa empresa por voluntad propia, así que la empresa ve quién es aunque su perfil sea privado para el resto (skill `rgpd-privacidad`: el contacto lo inicia la persona). Lo que no cambia es su **perfil completo**, que sigue con su propia regla de visibilidad.
- **Una búsqueda de otra empresa responde 404**, no 403: la consulta filtra por `empresa.userId`, así que desde fuera no se distingue de una que no existe. Mismo criterio que una conversación ajena.
- **En los datos el estado se llama `RECHAZADA`; en pantalla se dice "descartada"** (`docs/producto.md`). El enum de la base de datos no se cambia por una palabra: el nombre de pantalla vive en `src/lib/estado-postulacion.ts`, que además da **dos redacciones del mismo estado**, una para la empresa ("Aceptada") y otra para el profesional ("Te han aceptado"). Las dos pantallas leen de ahí, así que no pueden describir lo mismo de dos maneras distintas.
- **Quién puede decidir se comprueba en la consulta, no en el formulario**: `responderPostulacion` busca la postulación filtrando por `busqueda.empresa.userId`, y si no aparece no escribe nada. Tiene prueba propia (`src/server/actions/postulaciones.test.ts`) que comprueba justo eso, porque por la interfaz no se puede provocar: una empresa ni siquiera puede abrir la búsqueda de otra.
- **Abrir la lista marca las postulaciones como VISTA**, igual que abrir un hilo marca los mensajes como leídos. Por eso la ficha **no** pinta una etiqueta "nueva": duraría un refresco. El aviso de "sin ver" vive en la lista de búsquedas, que es donde sirve.
- El orden sale de `compararPorEncaje` y el porcentaje de `calcularEncaje`, los mismos que el feed, la búsqueda y las sugerencias.

## Edición de perfil

- **Solo el propio perfil**: el id no llega del formulario, se busca por el `userId` de la sesión. No hay forma de editar el de otra persona aunque se manipule lo enviado.
- **Los formularios son controlados, y el `<form>` se vuelve a montar al terminar la acción.** React **vacía los campos de un formulario en cuanto termina una server action**, también los controlados: al guardar, el formulario se quedaba en blanco aunque el dato sí estuviera guardado, y al fallar la validación se perdía lo escrito. La solución son dos piezas: estado de React en cada campo (para no perder lo escrito) y una `key` que cambia con cada resultado de la acción (para que el DOM se redibuje a partir de ese estado). El ajuste se hace **durante el render**, no en un `useEffect`: el linter del proyecto rechaza `setState` dentro de un efecto, y además así no hay un segundo pintado.
- **Cambiar la web puede costar el distintivo.** `revisarVerificacionDeEmpresa` solo concede el distintivo, nunca lo quita. Al editar, si el dominio del correo deja de coincidir con la web nueva, se retira ahí mismo: si no, bastaría con verificarse con un dominio y luego cambiar la web a otro. La pantalla lo avisa **antes** de guardar y el servidor lo dice después.
- **Las habilidades se reemplazan solo entre las que se mostraron.** El formulario envía un campo oculto por cada habilidad que había en pantalla; el servidor borra y recrea solo esas. Así, al cambiar de sector no desaparecen sin avisar las habilidades del sector anterior: siguen a la vista y se quitan a mano.
- **La visibilidad del perfil ya se puede cambiar.** Hasta ahora se respetaba en todas las consultas pero no había forma de elegirla (skill `rgpd-privacidad`); es un campo principal, no "edición avanzada".

## "Quién ha visto tu perfil"

- **Si el plan no es premium, la tabla ni se consulta.** `listarVisitasAMiPerfil` mira el plan de la sesión y vuelve antes de tocar la base de datos: lo que no se lee no se puede filtrar mal al pintar. El plan sale de la sesión, nunca de lo que diga el cliente.
- **Solo del propio perfil**: se resuelve el `perfilProfesionalId` o el `empresaId` a partir del `userId` de la sesión. No hay forma de pedir las visitas de otra persona.
- **Se listan también las visitas de quien tiene el perfil en privado.** La visibilidad decide quién te encuentra en un listado, no si puedes saber quién ha entrado en tu perfil; esa persona ha ido allí por voluntad propia. Su perfil, al abrirlo desde la lista, sigue con su propia regla de visibilidad.
- Pendiente para una fase posterior (skill `rgpd-privacidad`): un **modo de navegación privada**, como el de LinkedIn, para quien no quiera dejar rastro.

## Reglas que el modelo de datos deja al código (para `backend-dev`)

- **Una sola conversación por pareja**: no hay restricción en la base de datos (la mensajería está modelada con una tabla de participantes, reutilizable para grupos). Antes de crear una conversación hay que buscar si ya existe una con esos dos participantes.
- **`cuentaParaLimite`** se decide y se guarda al crear la conversación, y no se recalcula después. La regla de `docs/producto.md`: no cuentan las conversaciones con profesionales conectados ni con quien se ha postulado a una búsqueda de esa empresa.
- **El encaje no se guarda**: se calcula al consultar, comparando las habilidades que exige una búsqueda con las del profesional. Mismo cálculo para el feed y para la búsqueda, en un solo sitio.

## Imágenes en las publicaciones

`docs/producto.md` deja fuera de esta versión que los usuarios añadan imágenes, así que **el compositor del feed es solo texto**: tenía un campo de URL de imagen y se ha retirado. Las imágenes solo pueden venir de los datos iniciales.

Toda imagen lleva su **descripción escrita a mano** en el campo `imagenTextoAlternativo` de `Publicacion`, y **sin descripción la imagen no se muestra**: una imagen sin describir deja fuera a quien usa lector de pantalla, y un texto alternativo generado automáticamente ("imagen compartida por X") no describe nada. Ahora mismo ninguna publicación del seed tiene imagen, así que el campo está sin usar; cuando se añadan, cada una necesita su descripción.

## Texto alternativo de los retratos de los datos iniciales

Misma regla que las imágenes de las publicaciones: **toda imagen lleva su descripción escrita a mano**, mirándola. Las descripciones de los 6 retratos de `public/seed/` viven en `src/lib/retratos.ts`, **indexadas por la ruta del archivo**, y `Avatar` las busca ahí.

- **Por qué por ruta y no en la base de datos**: en esta versión *todas* las imágenes vienen de `public/seed/` —no hay subida de imágenes (`docs/producto.md`)—, así que una tabla de consulta junto a los archivos basta y evita una migración y tocar las ocho consultas que seleccionan `foto`. **Cuando exista la subida**, la descripción tendrá que viajar en la base de datos al lado de la foto, igual que `imagenTextoAlternativo` en `Publicacion`.
- **Los logotipos no llevan descripción y son decorativos** (`alt=""`): son marcas geométricas cuyo significado es el nombre de la empresa, y ese nombre va escrito al lado; con `alt={nombre}` un lector de pantalla lo decía dos veces seguidas. Un **retrato** sí la lleva, porque dice algo que el texto de al lado no dice.
- **Consecuencia conocida**: en el feed, quien aparece varias veces se describe varias veces. Si resulta verboso, la alternativa es describir el retrato solo donde la foto es el sujeto (el perfil) y dejarlo decorativo en las listas.

## Trampa de los scripts de npm

`db:migrate` y `db:reset` encadenaban dos comandos con `&&`. Eso rompe el paso de argumentos: `npm run db:migrate -- --name x` dejaba el flag en el **segundo** comando y `prisma migrate dev` se quedaba esperando el nombre de la migración sin que se viera el aviso. Ahora cada uno es un solo comando y `prisma generate` se ejecuta en un hook `post*` de npm, así los argumentos llegan al comando correcto.

## Datos iniciales y cuentas de prueba

- **Los correos y las webs usan el dominio reservado `.test`** (`admin@nebulasec-academy.test`, `mateo.herrera@correo-demo.test`). `.test` está reservado por la norma RFC 2606 y **nunca puede existir de verdad**, así que ningún correo de prueba puede acabar enviándose a una persona real ni ninguna web ficticia apuntar a un sitio que exista. La empresa `CodeCrafters School` mantiene a propósito un correo (`admin.codecrafters@correo-personal.test`) cuyo dominio no coincide con su web, para poder probar el caso de la empresa sin distintivo.
- **Las cuentas de prueba, con la contraseña de siempre (`formalink123`), están pensadas solo para el ordenador del propietario.** Para el despliegue de evaluación (`docs/despliegue.md`, decidido el 2026-11-26) se sembró aposta una demo equivalente contra Neon, pero con dos diferencias: la contraseña viene de `SEED_PASSWORD` (nunca `formalink123` fuera de local, `prisma/seed.ts`) y lo que crea sectores y habilidades —imprescindible para que la aplicación funcione— vive separado en `prisma/seed-taxonomia.ts`, que sí es seguro de ejecutar contra cualquier base. El seed completo sigue negándose a ejecutarse si `NODE_ENV` es `production` (Vercel lo pone así siempre, así que nunca corre como parte del build: se siembra a mano, desde un equipo de desarrollo, apuntando a la base remota).
- **Cambiar los identificadores del seed exige vaciar la base de datos.** El seed es idempotente porque hace `upsert` sobre claves estables (el correo de cada cuenta, la clave de cada empresa). Si se cambian esos identificadores —como ocurrió al pasar los dominios a `.test`— el `upsert` no reconoce las filas antiguas y crea otras nuevas al lado, dejando la base duplicada y a medias. En ese caso hay que vaciarla y rellenarla: `npx prisma migrate reset --force` seguido de `npm run db:seed`. Ojo: ese comando está protegido y pide consentimiento explícito de la persona antes de borrar nada.

## Aviso de seguridad conocido y aceptado

`npm audit` informa de 16 vulnerabilidades altas que son **una sola**: ReDoS en `picomatch` (GHSA-fc5q-39xc-vjpf), del que dependen ESLint, Vite y Vitest. Es herramienta de desarrollo, no llega al programa que se ejecuta, y no es alcanzable desde datos de un usuario. Lo que npm propone como arreglo es **bajar** a versiones anteriores (Vitest 3, eslint-config-next 16.3), así que no se aplica. Revisar cuando `picomatch` publique 4.0.8.

## Despliegue en Vercel (2026-11-26)

Guía completa, paso a paso, en `docs/despliegue.md`. Lo que cambió en el código para hacerlo
posible, en tres piezas:

- **`scripts/comprobar-bd-local.cjs`**: barrera que comprueba que `DATABASE_URL` apunta a
  `localhost`/`127.0.0.1` antes de `db:reset`, `db:migrate` (modo desarrollo) o cualquier prueba.
  En `.cjs`, no `.mjs`, porque Playwright carga su configuración con `require()` y no puede
  cargar un módulo ESM; Vitest (que sí es ESM) importa nombres de un módulo CommonJS sin
  problema.
- **`src/lib/env.ts`** acepta `postgres://` además de `postgresql://`: algunos proveedores en la
  nube (Neon entre ellos) pueden entregar la cadena con ese esquema.
- **`prisma/seed-taxonomia.ts`**, separado de `prisma/seed.ts`: ver la entrada de arriba sobre
  cuentas de prueba.

## Notas que siguen vigentes

**El estado del trabajo no vive aquí, vive en `docs/estado.md`.** Este archivo guarda decisiones
técnicas, que no caducan; el estado sí, y tenerlo en dos sitios garantiza que uno de los dos miente.
Lo que queda hoy, en orden, está en `docs/estado.md`, sección "Lo que queda": exportar a CSV las
postulaciones de una búsqueda y las alianzas editables. Todo lo demás de la primera versión está
hecho y probado de punta a punta.

**Nota sobre las pruebas con navegador:** los selectores de sector esconden el `input` real con `sr-only` para poder dibujar la pastilla de color. Playwright no puede marcar un elemento oculto, así que las pruebas **pulsan la etiqueta**, que es además lo que hace una persona, y comprueban después que el `input` quedó marcado.

### Dos reglas de orden que ya se cumplieron, y por qué se anotaron

Se dejan escritas porque el motivo sigue valiendo para cualquier funcionalidad nueva, no porque
quede algo por hacer:

- **La vista del perfil (sin edición) fue antes que la mensajería**, porque el flujo principal pasa
  por abrir el perfil de un formador para escribirle. Una funcionalidad sin punto de entrada desde
  el recorrido real no se puede comprobar de verdad. Mientras la mensajería no existió, el perfil y
  los resultados de la búsqueda **no pintaron botón "Escribir"**: un enlace que da 404 es peor que su
  ausencia.
- **El feed se construyó empezando por los dos tipos que necesita el flujo principal** (texto libre
  y búsquedas publicadas), con los otros dos —novedades de curso y logros o certificaciones— como lo
  primero que se añadiría si sobraba tiempo, por delante de cualquier otro extra. Sobró: los cuatro
  tipos están construidos. Ninguno requirió migración, porque ya estaban modelados.
