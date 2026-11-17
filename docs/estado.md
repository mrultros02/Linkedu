# Estado del proyecto

Última actualización: 2026-11-17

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
| `npm test` | 62 pruebas unitarias |
| `npm run test:e2e` | 16 pruebas de navegador |
| `npm run db:seed` · `npm run db:reset` | recargar o vaciar los datos iniciales |

**Pasar las cuatro cosas antes de cada commit**, incluidas las de navegador: romper una prueba de navegador sin darse cuenta ya ha pasado dos veces.

## Cuentas de prueba

Contraseña para todas: **`formalink123`**

| Correo | Tipo |
|---|---|
| `admin@nebulasec-academy.test` | empresa verificada |
| `mateo.herrera@correo-demo.test` | profesional, plan gratuito |
| `lucia.fernandez@correo-demo.test` | profesional, **premium** (ve las visitas a su perfil) |

También hay **modo invitado**: en `/entrar`, "Entrar como invitado".

Datos iniciales: 16 usuarios (4 empresas, una sin verificar a propósito, y 12 profesionales, 3 por sector), 26 habilidades, 20 publicaciones de los 4 tipos, 5 búsquedas, 9 postulaciones, 4 conversaciones, 10 visitas de perfil. Todo ficticio, con dominios `.test`.

## Hecho

- **Proyecto base**: Next 16.4.6, React 19.3.1, TypeScript 6.0.3, Tailwind 4.3.5, Prisma 7.10.1, PostgreSQL 18.6 en Docker. Versiones fijas a propósito; ver `docs/decisiones-tecnicas.md` antes de actualizar nada.
- **Cuentas** con Better Auth: registro de profesional y de empresa, inicio de sesión, confirmación de correo (el enlace se imprime en la consola del servidor) y verificación de empresa por dominio.
- **Modelo de datos completo** (29 tablas) y datos iniciales idempotentes.
- **Guía visual aplicada**: tokens en `globals.css`, tres fuentes y componentes base.
- **Armazón**: sin sesión la primera pantalla es `/entrar`; modo invitado por cookie; buscador global con desplegable de sector que viaja en la URL (`?sector=`) y filtra feed y búsqueda a la vez.
- **Portada**: feed social en tres columnas con los 4 tipos de publicación mezclados, orden mixto, compositor (solo texto), me gusta, comentarios, y sugerencias con el porcentaje de encaje. Una columna con barra inferior en móvil.
- **Vista de perfil** de profesional y de empresa, enlazada desde el feed y las sugerencias.
- **Encaje y orden del feed** como funciones puras con pruebas: mismo cálculo para el feed y para la búsqueda, para que no puedan contradecirse.

## Flujo principal: dónde está

1. ✅ La empresa entra y ve el feed de su sector
2. ⏳ Busca un formador por sector y habilidades — **`/buscar` es una pantalla provisional**
3. ⚠️ Abre su perfil ✅ y le escribe — **falta la mensajería**
4. ✅ El formador ve la búsqueda publicada y se postula
5. ⏳ La empresa ve la postulación — **falta su pantalla**

## Lo que queda, en orden

1. **Búsqueda con encaje** (`/buscar`): profesionales por sector y habilidades, ordenados por encaje, con filtro opcional de encaje mínimo. El cálculo ya existe en `src/lib/encaje.ts`; **usarlo, no rehacerlo**. La página actual solo recoge lo que se busca.
2. **Mensajería** y, con ella, el **botón "Escribir" del perfil**. Hoy no existe ese botón a propósito, para no dejar un enlace que dé 404. Al construirla, añadir también "Mensajes" a `src/components/layout/BarraInferior.tsx`. Dos reglas que el modelo de datos deja al código, explicadas en `docs/decisiones-tecnicas.md`: comprobar que no exista ya una conversación entre esas dos personas antes de crear otra, y decidir al crearla si cuenta para el límite mensual.
3. **Pantalla de postulaciones de la empresa**: las postulaciones a cada búsqueda, ordenadas por encaje.
4. **Prueba de navegador del flujo principal completo**, de los 5 pasos de principio a fin.

Si sobra tiempo, en este orden: **alianzas editables** (proponer y aceptar), **"quién ha visto tu perfil" en pantalla** (las visitas ya se registran) y **límite mensual de conversaciones** (la regla está escrita, sin aplicar).

## A medias o pendiente de decidir

- **`/buscar` es provisional**: funciona el buscador de la barra superior y recoge texto y sector, pero no muestra resultados.
- **Imágenes en publicaciones**: el campo `imagenTextoAlternativo` existe y está sin usar, porque ninguna publicación del seed tiene imagen. Si se añaden, cada una necesita su **descripción escrita a mano**; sin ella la imagen no se muestra.
- **Sugerencias para cuentas de empresa**: la columna derecha queda vacía. `docs/producto.md` no dice qué debería ver una empresa ahí. **Decisión de producto pendiente.**
- **Sugerencias para el invitado**: la columna derecha se oculta. Se eligió por simplicidad; se puede cambiar a una invitación.
- **Comentarios del feed**: se muestran los 2 más recientes, sin "ver todos".
- **Sub-listados del perfil** (habilidades, certificaciones, cursos, alianzas): acotados a 30 en la consulta, sin paginación en pantalla. Suficiente con los datos iniciales.
- **`npm audit`** avisa de 16 vulnerabilidades altas que son una sola, en herramientas de desarrollo, y cuyo arreglo propuesto es bajar de versión. Aceptado y anotado; no aplicar `npm audit fix --force`.
- **Antes de cualquier despliegue**: eliminar las cuentas de prueba. El seed se niega a ejecutarse si `NODE_ENV` es `production`.

## Si falta tiempo

Orden de recortes en `docs/producto.md`, sección "Si falta tiempo". El feed con sus 4 tipos, el modo invitado y el flujo principal **no se recortan**.
