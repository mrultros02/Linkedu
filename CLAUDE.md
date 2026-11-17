# FormaLink

Red social profesional para **empresas de formación** y los **formadores y creadores de contenido** de su sector. A diferencia de LinkedIn, no es un mercado laboral masivo: cada empresa de formación busca perfiles de su especialidad (p. ej. una empresa de ciberseguridad busca formadores de ciberseguridad).

Todo lo decidido sobre el producto está en `docs/producto.md`.

**Al empezar una sesión, lee `docs/estado.md`**: dice qué está hecho, qué queda y cómo arrancar.

## Fase actual: primera versión (aplicación real)

- Qué incluye, flujo principal, datos iniciales y recortes: `docs/producto.md`, sección "Primera versión".
- Cómo construirla: skill `primera-version` (base de datos real en local, cuentas, datos iniciales ficticios, funcionalidades completas).
- Lo que se construya tiene que funcionar de verdad; si falta tiempo, se recorta en el orden de `docs/producto.md`, no se deja a medias.
- No inventes requisitos que no estén en `docs/producto.md`: pregunta o usa la skill `descubrimiento-producto`.
- Cuando construyas algo, resume en lenguaje sencillo cómo funciona.

## Stack

Next.js (App Router) · TypeScript · Tailwind · PostgreSQL · Prisma · Zod · Vitest · Playwright.

## Comandos

- `npm run dev` — servidor de desarrollo
- `npx tsc --noEmit` — comprobar tipos
- `npm run lint` — linter
- `npm test` — pruebas unitarias
- `npx prisma migrate dev` — aplicar cambios del esquema a la base de datos
- `npx prisma db seed` — cargar los datos iniciales

## Equipo de agentes (`.claude/agents/`)

| Agente | Cuándo usarlo |
|---|---|
| `arquitecto` | Antes de construir algo nuevo; decisiones técnicas |
| `frontend-dev` | Páginas y componentes |
| `qa-tester` | Pruebas, incluido el flujo principal |
| `revisor` | Revisión de calidad y errores (solo lectura) |
| `especialista-diseno` | Guía visual (`docs/guia-visual.md`) y revisión de pantallas |
| `especialista-negocio` | Modelo de negocio y precios (`docs/negocio.md`) |
| `especialista-mercado` | Mercado de la formación tecnológica en España (`docs/mercado.md`) |
| `especialista-marketing` | Presentación, mensaje y primeros usuarios (`docs/presentacion.md`) |
| `modelador-datos` | Esquema de base de datos, migraciones y datos iniciales |
| `backend-dev` | Lógica de servidor, autenticación y permisos |

Para una pantalla o funcionalidad completa usa la skill `nueva-funcionalidad`.

## Skills (`.claude/skills/`)

`primera-version` · `descubrimiento-producto` · `modelo-dominio` · `convenciones-nextjs` · `rgpd-privacidad` · `nueva-funcionalidad`

## Reglas generales

- Las decisiones de producto, negocio y diseño las toma la persona: los especialistas proponen, tú presentas opciones y preguntas.
- Taxonomía controlada de sectores y habilidades (no texto libre).
- Datos iniciales siempre ficticios: sin personas ni empresas reales.
- Cambios pequeños, comprobados con tipos y pruebas antes de darlos por terminados.
- Responde en español.
