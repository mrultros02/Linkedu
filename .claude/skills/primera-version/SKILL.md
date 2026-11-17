---
name: primera-version
description: Reglas para construir la primera versión de la red social - aplicación real con base de datos y cuentas que funciona en local, datos iniciales ficticios, construcción por funcionalidades completas y prioridades. Consúltala antes de planificar, construir o revisar cualquier parte.
---

# Cómo se construye la primera versión

Qué entra, qué no, el flujo principal, los datos iniciales y qué recortar están en `docs/producto.md`, sección "Primera versión". Esta skill dice **cómo** construirla.

1. **Producto real, no maqueta.** Base de datos PostgreSQL, cuentas reales y lógica real. Nada de datos simulados en los componentes.
2. **Funciona en local.** No hay despliegue en esta versión: la aplicación corre en el ordenador del propietario. No configures hosting.
3. **Por funcionalidades completas.** Esquema, servidor y pantalla de una funcionalidad antes de pasar a la siguiente. Nada a medias en varias partes a la vez.
4. **Sigue `convenciones-nextjs`**: validación con Zod, autorización en el servidor, acceso a datos solo desde `src/server/`.
5. **Seguridad real**: contraseñas con hash, sesiones seguras, permisos comprobados en cada acción y secretos solo en `.env` (con un `.env.example` sin valores reales).
6. **Datos iniciales** en `prisma/seed.ts`, ficticios y coherentes por sector, con las cuentas de prueba documentadas en el README. Debe poder ejecutarse de nuevo sin romper nada. Las fotos de perfil y logotipos generados con IA se guardan en `public/` y el seed los referencia; si aún no existen, usa iniciales y avisa a la persona de qué imágenes faltan.
7. **El flujo principal** de `docs/producto.md` tiene que funcionar siempre de principio a fin.
8. **Recortes**: si falta tiempo, solo en el orden indicado en `docs/producto.md`, y avisando a la persona.
9. **Explicar lo construido**: al terminar cada funcionalidad, resume en lenguaje sencillo qué tablas usa, qué hace el servidor y qué se comprueba.

Las decisiones de cómo instalar PostgreSQL y qué librería de autenticación usar las propone el `arquitecto` con información actual y las aprueba la persona.
