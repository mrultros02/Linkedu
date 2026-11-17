---
name: modelo-dominio
description: Modelo de dominio de FormaLink (entidades, relaciones y taxonomía de habilidades y sectores). Consúltala al diseñar esquema de datos, búsquedas, perfiles u ofertas, o al razonar sobre cómo se conectan empresas y profesionales.
---

# Modelo de dominio de FormaLink

Red social profesional **cerrada a un nicho**: empresas de formación que buscan profesionales de su especialidad (ejemplo: una empresa de ciberseguridad ofensiva busca perfiles de ciberseguridad, no de restauración de obras).

## Entidades principales (propuesta inicial, validar con `docs/producto.md`)

- **Usuario**: cuenta de acceso. Tiene un rol: `PROFESIONAL` o `ORGANIZACION_ADMIN`.
- **PerfilProfesional**: titular, resumen, ubicación, disponibilidad, experiencia, formación, visibilidad.
- **Organizacion** (empresa de formación): nombre, descripción, web, sectores en los que forma, miembros.
- **Sector**: ámbito de especialidad (ciberseguridad, cloud, restauración, etc.). Es el eje que da coherencia a la plataforma.
- **Habilidad**: competencia concreta (pentesting web, Kubernetes, AWS, etc.), asociada a uno o varios sectores.
- **HabilidadProfesional**: relación perfil-habilidad con nivel y años de experiencia, y posible validación (certificaciones, avales).
- **Certificacion**: título o acreditación (OSCP, CISSP…), con emisor y fecha.
- **Oferta**: búsqueda de profesional publicada por una organización (formador/instructor o creador de contenido, que son los dos perfiles decididos), con sector, habilidades requeridas y modalidad.
- **Plan**: `GRATUITO` o `PREMIUM` en la cuenta (sin pagos todavía). Determina el límite de conversaciones nuevas de una empresa (15 / 100 al mes) y si se ve la lista de visitas.
- **VisitaPerfil**: quién vio qué perfil y cuándo.
- **Foto de perfil / logotipo**: campo de URL de imagen en perfiles y organizaciones; en la primera versión solo lo rellenan los datos iniciales.
- **Encaje**: no se guarda; se calcula como porcentaje de habilidades requeridas que tiene el profesional, con la lista de coincidencias y de faltas.
- **Publicacion**: contenido del feed. La plataforma es una red social completa (feed, publicaciones, seguidores o conexiones); el detalle está en `docs/producto.md`.
- **Candidatura / Contacto**: interés entre un profesional y una organización.

## Reglas del dominio

1. **Sector como filtro principal**: una organización declara sus sectores, y el sistema prioriza profesionales y ofertas de esos sectores. Esto es lo que diferencia el producto de una red generalista.
2. **Taxonomía controlada**: habilidades y sectores son tablas normalizadas con nombre canónico y sinónimos. No uses texto libre para el matching. Permite proponer habilidades nuevas, pero pasan por moderación o alta controlada.
3. **Relación habilidad-sector** de muchos a muchos: una habilidad (por ejemplo, Linux) puede pertenecer a varios sectores.
4. **Nivel de habilidad** con escala fija (por ejemplo: básico, intermedio, avanzado, experto) para poder comparar.
5. **Matching**: se puntúa por habilidades requeridas cubiertas, nivel, sector y disponibilidad. Debe poder explicarse al usuario ("coincide en 4 de 5 habilidades").

## Convenciones de nombres

- Tablas y modelos Prisma en singular y español sin tildes, o en inglés si el proyecto lo decide; **mantén una sola convención** y respétala.
- Identificadores `cuid()` o `uuid`, nunca autoincrementales expuestos en URLs públicas.
- Campos de auditoría en todas las tablas: `createdAt`, `updatedAt`.
