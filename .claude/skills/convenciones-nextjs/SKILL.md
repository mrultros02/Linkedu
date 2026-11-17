---
name: convenciones-nextjs
description: Convenciones técnicas del proyecto FormaLink (Next.js App Router, TypeScript, Prisma, PostgreSQL, Zod, Tailwind) - estructura de carpetas, validación, permisos, errores y pruebas. Consúltala antes de escribir o revisar código.
---

# Convenciones técnicas

## Stack

Next.js (App Router) · TypeScript estricto · PostgreSQL · Prisma · Zod · Tailwind CSS · Vitest (unitarias) · Playwright (e2e).

## Estructura

```
src/
  app/              rutas y layouts (Server Components por defecto)
  components/       componentes de UI reutilizables
  server/
    actions/        server actions agrupadas por dominio
    queries/        lecturas de datos reutilizables
    auth/           sesión y comprobación de permisos
  lib/              utilidades sin dependencia de framework
  schemas/          esquemas Zod compartidos cliente/servidor
prisma/             schema.prisma, migraciones y seed
tests/              pruebas e2e
```

## Reglas de código

1. **Validación en el límite**: toda entrada externa pasa por un esquema Zod en el servidor.
2. **Autorización en el servidor**: cada server action o route handler comprueba sesión y permisos antes de leer o escribir. Nunca confíes en datos del cliente (IDs, roles).
3. **Acceso a datos solo desde `server/`**: los componentes no importan Prisma directamente.
4. **Errores**: devuelve resultados tipados (`{ ok: true, data } | { ok: false, error }`) en acciones esperables; lanza excepciones solo para fallos inesperados.
5. **Server Components por defecto**; `"use client"` solo si hay estado o eventos.
6. **TypeScript**: sin `any`; tipos derivados de Prisma y Zod en lugar de duplicarlos.
7. **Paginación obligatoria** en cualquier listado (perfiles, ofertas, feed).
8. **Variables de entorno** validadas al arrancar; nunca secretos en el repositorio.

## Calidad

- Antes de dar algo por terminado: `npx tsc --noEmit`, linter y tests relacionados deben pasar.
- Cada funcionalidad con permisos incluye al menos un test de acceso denegado.
- Commits pequeños y con mensaje descriptivo.
