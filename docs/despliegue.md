# Despliegue en Vercel (demostración de evaluación)

Decidido el 2026-11-26. Es una **demostración de evaluación**, en la URL que da Vercel por
defecto (`*.vercel.app`): no hay dominio propio. No sustituye ni cambia la fase de producto
("Primera versión"); solo la publica en internet para poder evaluarla sin instalar nada.

## Decisiones

- **Base de datos**: Neon, vía la integración del Marketplace de Vercel. Es Postgres puro
  (compatible con `@prisma/adapter-pg` + `pg`, sin driver especial). Cadena *pooled* para la
  app, cadena directa para migrar.
- **Correo de verificación**: sin envío real (ya no era obligatorio verificar para entrar).
  Consecuencia aceptada: ninguna empresa nueva que se registre en el despliegue podrá conseguir
  el distintivo de verificada, porque ese distintivo se concede solo al verificar el correo.
- **Cuentas de prueba**: el seed se separó en dos ([docs/decisiones-tecnicas.md](decisiones-tecnicas.md)):
  - `prisma/seed-taxonomia.ts` — solo sectores y habilidades, sin cuentas. Seguro contra
    cualquier base, incluida la de producción: sin esto la aplicación no funciona (no se puede
    registrar nadie ni publicar una búsqueda).
  - `prisma/seed.ts` — la demo completa (4 empresas, 12 profesionales, feed, mensajes…), con la
    contraseña fijada por `SEED_PASSWORD` en vez de `formalink123` cuando la base no es local.
    Se decidió sembrar la demo en el despliegue (no dejarlo vacío): sin datos no se puede
    evaluar el feed, la búsqueda ni el flujo principal.
- **Barreras de seguridad**: `db:reset`, `db:migrate` (modo desarrollo) y las pruebas se niegan a
  ejecutarse si `DATABASE_URL` no es local (`scripts/comprobar-bd-local.cjs`). La cadena de Neon
  vive solo en `.env.production.local` (ignorado por git), nunca en `.env`.
- **RGPD**: `/legal/privacidad` tiene un aviso real (qué se guarda, para qué, que es una
  demostración y los datos pueden borrarse sin aviso). `/registro` avisa de forma permanente de
  que no hay que usar datos reales.

## Antes de desplegar, una sola vez: crear la base en Neon

1. En el panel de Vercel, en el proyecto (o al importarlo), añade la integración **Neon**
   (Marketplace → Neon → Add Integration). Esto crea el proyecto de Neon y dos variables de
   entorno en Vercel automáticamente.
2. En el panel de Neon, busca las dos cadenas de conexión del proyecto creado:
   - La **pooled** (host con sufijo `-pooler`): es la que usará la aplicación.
   - La **directa** (sin `-pooler`): es la que usarás tú, desde tu equipo, para migrar y sembrar.
3. Guarda la cadena directa en un archivo `.env.production.local` en tu copia local del
   proyecto (ese archivo ya está ignorado por git, igual que todo `.env*`):

   ```
   DATABASE_URL="<cadena directa de Neon>"
   ```

   No lo necesitas para nada automático; es solo para no reescribir la cadena entera cada vez
   que ejecutes un comando contra Neon desde tu equipo.
4. Comprueba el esquema de la cadena: si Neon la da como `postgres://` en vez de
   `postgresql://`, no pasa nada — ya se acepta (`src/lib/env.ts`).

## Aplicar las migraciones y sembrar, desde tu equipo

Todo esto se ejecuta **a mano, desde tu equipo**, nunca como parte del build de Vercel (para que
ninguna rama de *preview* migre o siembre la base de producción por accidente).

```bash
# Carga la cadena directa de .env.production.local en esta terminal.
set -a; source .env.production.local; set +a

# 1. Aplica el esquema completo.
npx prisma migrate deploy

# 2. Siembra solo sectores y habilidades (obligatorio: sin esto no funciona nada).
npx tsx prisma/seed-taxonomia.ts

# 3. (Opcional, decidido que sí para esta demo) Siembra las cuentas de prueba,
#    con una contraseña propia distinta de formalink123.
SEED_PASSWORD="<una contraseña nueva, no la de desarrollo>" \
BETTER_AUTH_SECRET="<el mismo secreto que vas a poner en Vercel>" \
BETTER_AUTH_URL="<la URL que te dé Vercel, con https://>" \
npx tsx prisma/seed.ts
```

El paso 3 necesita `BETTER_AUTH_SECRET` y `BETTER_AUTH_URL` porque `seed.ts` importa la
configuración de Better Auth, que los valida al arrancar. Usa los mismos valores que vas a
configurar en Vercel.

**La barrera de seguridad no bloqueará estos tres comandos**: solo bloquea `npm run db:reset` y
`npm run db:migrate` (el de desarrollo) y las pruebas, que son los que podrían borrar o
desincronizar una base por accidente. `migrate deploy` y los dos seeds no son scripts de npm —
se ejecutan tal cual, a mano, fuera de esa barrera, tal y como están pensados para usarse.

## Variables de entorno en Vercel

En el proyecto de Vercel, pestaña **Settings → Environment Variables**. Las tres son
obligatorias y van **solo en el entorno Production**, no en Preview (para no exponer la base de
producción a cada rama ni a URLs de *preview* con las que Better Auth no va a funcionar):

| Variable | Valor | Entorno |
|---|---|---|
| `DATABASE_URL` | La cadena **pooled** de Neon (con sufijo `-pooler`) | Production |
| `BETTER_AUTH_SECRET` | Uno nuevo, generado con `openssl rand -base64 32`. **Nunca** el de tu `.env.local` | Production |
| `BETTER_AUTH_URL` | El dominio que te dé Vercel, con `https://` por delante (p. ej. `https://formalink.vercel.app`) | Production |

No hace falta ninguna variable `NEXT_PUBLIC_*`, ni `RESEND_API_KEY` (no hay envío de correo
real), ni `SEED_PASSWORD` (esa solo se usa desde tu equipo, nunca en Vercel).

## Build Command en Vercel

En **Settings → Build & Development Settings**, sustituye el comando de build por:

```
prisma generate && next build
```

Motivo: el cliente de Prisma (`src/generated/prisma`) está en `.gitignore` a propósito (código
generado, tiene que coincidir siempre con la versión instalada), así que no llega en el
repositorio. Sin este paso explícito, el build fallaría buscando ese módulo si Vercel reutiliza
una caché de `node_modules` y se salta el `postinstall`.

No hace falta tocar nada más: `serverExternalPackages` y `cacheComponents: false` ya están bien
como están en `next.config.ts`.

## Primer despliegue

1. Importa el repositorio en Vercel (si no lo está ya).
2. Configura las tres variables de entorno de arriba, solo en Production.
3. Configura el Build Command de arriba.
4. Antes de darle a desplegar, haz los pasos de "Aplicar las migraciones y sembrar" contra la
   base de Neon.
5. Despliega. El primer build fallará con un mensaje claro si falta alguna de las tres variables
   (se validan al arrancar, en `src/lib/env.ts`).
6. Abre la URL que te dé Vercel y recorre el flujo principal a mano con las cuentas de prueba del
   seed (si decidiste sembrarlas), con la contraseña que hayas puesto en `SEED_PASSWORD`.

## Qué no cubre este despliegue

- **Previews**: no están pensados para funcionar (Better Auth necesita `BETTER_AUTH_URL` fijo, y
  cada preview tiene un dominio distinto). Solo se despliega Production.
- **Correo real**: ninguna empresa nueva que se registre en el despliegue podrá conseguir el
  distintivo de verificada. Es una consecuencia aceptada, no un error.
- **Dominio propio**: la demostración vive en la URL que da Vercel por defecto.
