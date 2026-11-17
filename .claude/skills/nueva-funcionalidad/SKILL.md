---
name: nueva-funcionalidad
description: Flujo completo para construir una funcionalidad nueva de FormaLink coordinando subagentes (diseño, datos, backend, frontend, pruebas, revisión). Úsala cuando el usuario pida implementar una funcionalidad de principio a fin, por ejemplo perfiles, habilidades, ofertas o búsqueda.
---

# Flujo para una funcionalidad nueva

Tú, como agente principal, coordinas. Los subagentes de este proyecto no tienen la herramienta `Agent` en su lista `tools`, así que no lanzan otros subagentes: la delegación sale siempre de aquí. Pasa a cada uno **todo el contexto que necesita en el prompt** (rutas, decisiones, requisitos): no ven esta conversación.

## Pasos

1. **Aclarar**: si el requisito no está en `docs/producto.md` o es ambiguo, usa la skill `descubrimiento-producto` antes de construir.
2. **Diseñar**: delega en `arquitecto`. Pídele un plan con pasos pequeños. Presenta el plan al usuario si hay decisiones relevantes.
3. **Datos**: si hay cambios de esquema, delega en `modelador-datos` y espera a que termine (el resto depende de ello).
4. **Implementar**: `backend-dev` y `frontend-dev` pueden trabajar **en paralelo** si el contrato entre ambos (firmas de las server actions, tipos) está definido en el plan. Si no, primero backend.
5. **Probar**: delega en `qa-tester`. Los fallos reales vuelven al agente que corresponda.
6. **Revisar**: delega en `revisor`. Resuelve los hallazgos críticos e importantes y repite la revisión sobre lo cambiado.
7. **Cerrar**: ejecuta tú mismo `npx tsc --noEmit` y los tests, y actualiza `docs/producto.md` si cambió algo decidido.

## Añadidos en la primera versión

- Antes de construir, comprueba que la funcionalidad está en la sección "Primera versión" de `docs/producto.md`; si no, pregunta.
- Tras implementar la pantalla, `especialista-diseno` la revisa antes de las pruebas.
- Actualiza los datos iniciales (`prisma/seed.ts`) si la funcionalidad añade tablas, para que la plataforma no se vea vacía.
- Al cerrar, explica a la persona en lenguaje sencillo qué se ha hecho y cómo funciona.

## Reglas para ahorrar coste y contexto

- No lances un subagente para tareas triviales que puedas hacer directamente en un paso.
- Un agente por responsabilidad; no pidas a uno lo que hace otro.
- Pide siempre respuestas resumidas a los subagentes y evita que te devuelvan archivos completos.
- No repitas pasos ya hechos: si `arquitecto` ya diseñó algo, pásale su plan a los demás en lugar de volver a analizar.
