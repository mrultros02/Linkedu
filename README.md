# FormaLink: guía de uso del sistema de agentes

Esta guía explica cómo trabajar con los agentes y skills de este proyecto, pensada para quien usa la orquestación con agentes por primera vez.

## Arranque rápido (la aplicación ya existe)

Requisitos: Node 20 o superior y Docker. Desde la carpeta del proyecto:

```bash
npm install                 # dependencias (versiones fijas, ver .npmrc)
cp .env.example .env.local  # y cambia BETTER_AUTH_SECRET por: openssl rand -base64 32
npm run db:up               # PostgreSQL 18 en un contenedor, puerto 5433
npx prisma migrate dev      # crea las tablas
npm run db:seed             # datos iniciales
npm run dev                 # http://localhost:3000
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run typecheck` | Comprobar tipos |
| `npm run lint` | Linter |
| `npm test` | Pruebas unitarias |
| `npm run test:e2e` | Pruebas de extremo a extremo con navegador (necesita la base de datos arrancada) |
| `npm run db:up` / `db:down` | Arrancar / parar la base de datos |
| `npm run db:migrate` | Aplicar cambios del esquema |
| `npm run db:seed` | Cargar los datos iniciales |
| `npm run db:reset` | Vaciar la base de datos y volver a sembrarla |
| `npm run db:studio` | Ver y editar los datos en el navegador |

La base de datos usa el puerto **5433** del equipo (el 5432 estaba ocupado por otro proyecto). La cadena de conexión está en `.env.local`, que no se comitea; `.env.example` es la plantilla.

### Cuentas de prueba

Los datos iniciales (`prisma/seed.ts`) crean 4 empresas y 12 profesionales ficticios. La contraseña es la misma para todas: **`formalink123`**.

| Cuenta | Email | Tipo | Plan |
|---|---|---|---|
| Empresa (verificada) | `admin@nebulasec-academy.test` | Empresa | Gratuito |
| Profesional | `mateo.herrera@correo-demo.test` | Profesional | Gratuito |
| Profesional premium | `lucia.fernandez@correo-demo.test` | Profesional | Premium (ve quién ha visitado su perfil) |

Hay una cuarta empresa (`CodeCrafters School`, correo `admin.codecrafters@correo-personal.test`) registrada **sin** distintivo de verificación a propósito: su dominio de correo no coincide con su web.

Las decisiones técnicas y visuales están en `docs/decisiones-tecnicas.md` y `docs/guia-visual.md`.

## 1. Idea general en 2 minutos

Trabajas con **Claude Code** dentro de esta carpeta. Claude Code lee automáticamente:

| Archivo o carpeta | Qué es | Analogía |
|---|---|---|
| `CLAUDE.md` | Contexto breve del proyecto que Claude lee siempre | La ficha del proyecto |
| `.claude/agents/` | **Subagentes**: especialistas con su propio contexto y herramientas limitadas | Los miembros del equipo |
| `.claude/skills/` | **Skills**: instrucciones y conocimiento que Claude carga cuando hacen falta | Los manuales de la empresa |
| `docs/producto.md` | Qué es FormaLink, qué está decidido y qué falta | La memoria del producto |

Tú hablas con el **agente principal**, que actúa como jefe de equipo. Cuando una tarea encaja con un especialista, el principal le delega el trabajo; el especialista trabaja aparte y devuelve solo un resumen. Así la conversación principal no se llena de detalles y cada agente se centra en lo suyo.

**Importante:** los subagentes no ven tu conversación. Solo reciben lo que el agente principal les escribe en el encargo. Por eso conviene que `docs/producto.md` y `CLAUDE.md` estén siempre al día: son la memoria compartida.

## 2. Preparación (una sola vez)

1. **Instala Claude Code** siguiendo la documentación oficial: https://docs.claude.com/en/docs/claude-code/overview
2. Copia esta carpeta (`formalink/`) donde quieras tener tu proyecto y ábrela en una terminal.
3. Arranca Claude Code ejecutando `claude` dentro de la carpeta.
4. Si usas Git, haz un commit inicial. Así puedes deshacer cualquier cambio de los agentes.

**Fase actual: primera versión**, con base de datos y cuentas, funcionando en tu ordenador. Qué incluye está en `docs/producto.md`, sección "Primera versión". El proyecto base (Next.js, Prisma y PostgreSQL) ya está montado: ver "Arranque rápido" más arriba.

Para abrir una sesión de trabajo:

```bash
cd /home/archlioli/DAW/FormaLink
claude
```

## 3. Los agentes: quién hace qué

| Agente | Úsalo para | Puede modificar archivos |
|---|---|---|
| `arquitecto` | Diseñar antes de construir; decidir entre opciones técnicas | No |
| `modelador-datos` | Tablas, relaciones, migraciones | Sí |
| `backend-dev` | Lógica de servidor, permisos, validación | Sí |
| `frontend-dev` | Páginas y componentes | Sí |
| `qa-tester` | Escribir y ejecutar pruebas | Solo pruebas |
| `revisor` | Revisar seguridad, RGPD y calidad | No |
| `especialista-diseno` | Guía visual y revisión de pantallas | Solo `docs/guia-visual.md` |
| `especialista-negocio` | Modelo de negocio y precios | Solo `docs/negocio.md` |
| `especialista-mercado` | Mercado de la formación tecnológica en España | Solo `docs/mercado.md` |
| `especialista-marketing` | Presentación, mensaje y primeros usuarios | Solo `docs/presentacion.md` |

La skill `primera-version` recoge las reglas y prioridades de esta fase.

### Cómo pedirle algo a un agente

Claude elige solo al especialista según la descripción de cada agente, pero la forma más fiable es **nombrarlo**:

> Usa el agente arquitecto para proponer cómo guardar las habilidades de un profesional.

> Usa el agente revisor sobre lo que acabamos de implementar.

Si Claude hace una tarea directamente en lugar de delegarla, vuelve a pedirla nombrando al agente.

## 4. Las skills: qué hacen y cómo se activan

Las skills se activan de dos maneras:
- **Automáticamente**, cuando tu petición encaja con su descripción.
- **Manualmente**, escribiendo `/` seguido de su nombre.

| Skill | Cuándo usarla |
|---|---|
| `/descubrimiento-producto` | Cuando no sepas qué debe tener la web. Te hace preguntas y guarda las respuestas en `docs/producto.md` |
| `/nueva-funcionalidad` | Para construir una funcionalidad completa coordinando a todos los agentes |
| `modelo-dominio` | Referencia de entidades y reglas (la usan los agentes; rara vez la invocarás tú) |
| `convenciones-nextjs` | Reglas técnicas del código (también la usan los agentes) |
| `rgpd-privacidad` | Requisitos de privacidad (también la usan los agentes) |

## 5. Flujo de trabajo recomendado

### Fase A: definir el producto (ahora mismo)

1. Ejecuta `/descubrimiento-producto`.
2. Responde a las preguntas de **un tema cada vez** (por ejemplo, el perfil de profesional).
3. Revisa `docs/producto.md`: lo confirmado pasa a "Decidido", lo dudoso a "Preguntas abiertas".
4. Repite con otros temas: perfil de empresa, búsqueda, ofertas, contacto…

No construyas nada que no esté en "Decidido".

### Fase B: construir una funcionalidad

1. Escribe: `/nueva-funcionalidad perfil de profesional con habilidades` (cambia el texto por la funcionalidad que toque).
2. Claude seguirá este orden: diseño (`arquitecto`) → datos (`modelador-datos`) → backend y frontend → pruebas (`qa-tester`) → revisión (`revisor`).
3. **Lee el plan del arquitecto antes de que siga.** Es el mejor momento para corregir el rumbo.
4. Al terminar, pide un resumen y prueba tú mismo la aplicación.
5. Haz un commit de Git por funcionalidad terminada.

### Fase C: mantenimiento

- Errores: describe el problema y pide `qa-tester` para reproducirlo, y luego `backend-dev` o `frontend-dev` para arreglarlo.
- Antes de cada lanzamiento: `Usa el agente revisor sobre todo el código` y repasa `rgpd-privacidad`.

## 6. Cómo escribir buenas peticiones

- **Concretas**: "añade el campo disponibilidad al perfil de profesional" funciona mejor que "mejora los perfiles".
- **Una funcionalidad a la vez.** Los cambios grandes salen peor y son más difíciles de revisar.
- **Con criterio de éxito**: "debe poder filtrarse por sector y por habilidad".
- **Pide que explique antes de actuar** si no estás seguro: "explícame el plan antes de tocar nada".
- Si Claude te pregunta algo, es porque falta información. Responder bien ahorra rehacer trabajo.

## 7. Buenas prácticas con agentes

1. **Mantén la memoria al día.** Cuando se tome una decisión, que quede en `docs/producto.md`. Si no está escrita, los agentes no la conocen.
2. **Revisa lo importante tú mismo**: modelo de datos, permisos y todo lo relacionado con datos personales.
3. **No abuses de los agentes.** Para un cambio pequeño no hace falta orquestar: pídeselo directamente a Claude. Cada subagente consume coste y tiempo.
4. **Usa Git.** Un commit por paso te permite volver atrás si algo sale mal.
5. **Corrige y mejora el sistema.** Si un agente falla siempre en lo mismo, edita su archivo en `.claude/agents/` y añade la regla que faltaba. Son archivos de texto normales.
6. **Controla los permisos.** Claude Code te pedirá confirmación para ejecutar comandos o editar archivos. Lee qué va a hacer antes de aceptar, sobre todo con comandos que borren o modifiquen datos.

## 8. Problemas habituales

| Síntoma | Qué probar |
|---|---|
| Claude no usa un agente | Nómbralo explícitamente en la petición. Si sigue sin funcionar, mejora la `description` del agente |
| No reconoce un agente o skill nuevo | Reinicia la sesión de Claude Code. Comprueba que el archivo está en `.claude/agents/` o `.claude/skills/<nombre>/SKILL.md` |
| Un agente inventa requisitos | Comprueba que `docs/producto.md` tenga esa decisión. Si no, definirla con `/descubrimiento-producto` |
| Un agente hace cosas fuera de su papel | Revisa la lista `tools:` de su archivo y quita lo que no necesite |
| Gasta demasiado | Pide tareas más pequeñas y evita lanzar muchos agentes a la vez. Cambia `model: opus` por `sonnet` en los agentes que no necesiten tanta potencia |
| Los cambios salen mal | Vuelve al último commit de Git y repite con una petición más concreta |

## 9. Cómo editar y ampliar el sistema

**Un agente** es un archivo `.md` con esta forma:

```markdown
---
name: nombre-del-agente
description: Cuándo debe usarse este agente (sé específico)
tools: Read, Grep, Glob
model: sonnet
skills:
  - nombre-de-una-skill
---

Instrucciones del agente: su rol, qué hacer paso a paso y cómo devolver el resultado.
```

**Una skill** es una carpeta con un `SKILL.md`:

```markdown
---
name: nombre-de-la-skill
description: Cuándo debe usarse esta skill
---

Instrucciones y conocimiento que Claude cargará cuando la necesite.
```

Reglas para que funcionen bien:
- El `name` debe coincidir con el nombre del archivo (agentes) o de la carpeta (skills).
- La `description` es lo que Claude lee para decidir cuándo usarlo: hazla concreta.
- Da a cada agente solo las herramientas que necesita (`tools`).
- Los subagentes no heredan las skills: lista en `skills:` las que necesiten.
- Reinicia la sesión tras añadir nuevos archivos si no aparecen.

Si quieres un agente nuevo (por ejemplo, uno de DevOps o de documentación), pídeselo a Claude: *"Crea un subagente de despliegue siguiendo el formato de los de .claude/agents/"*.

## 10. Glosario

- **Agente**: Claude trabajando en bucle: lee, actúa con herramientas, comprueba y repite hasta terminar.
- **Subagente**: un agente que lanza el principal para una tarea concreta, con contexto propio.
- **Skill**: instrucciones empaquetadas que Claude carga bajo demanda.
- **Orquestación**: coordinar varios agentes para completar un trabajo grande.
- **Contexto**: la información que Claude tiene presente en cada momento. Es limitado, y por eso se reparte entre agentes.
- **Prompt**: el mensaje o encargo que escribes.
- **Migración**: un cambio versionado en la estructura de la base de datos.

## 11. Documentación oficial

- Subagentes: https://code.claude.com/docs/en/sub-agents
- Skills: https://code.claude.com/docs/en/skills
- Agent SDK: https://code.claude.com/docs/en/agent-sdk/overview
