---
name: rgpd-privacidad
description: Requisitos de privacidad y RGPD para FormaLink (datos personales de perfiles, consentimiento, derechos del usuario, minimización, retención). Consúltala al tocar datos personales, perfiles, búsqueda de personas, mensajería o analítica.
---

# Privacidad y RGPD

FormaLink trata datos personales y profesionales de personas en la UE. Esto es una guía técnica de diseño, no asesoramiento jurídico: antes del lanzamiento conviene validarla con un profesional del derecho de protección de datos.

## Principios que se traducen en código

1. **Minimización**: recoge solo los datos que la funcionalidad necesita. Si un campo no se usa, no se pide.
2. **Control de visibilidad**: cada perfil tiene un nivel de visibilidad (privado, solo organizaciones verificadas, público). Las consultas respetan ese nivel por defecto.
3. **Derechos del usuario**: debe existir forma de **acceder, rectificar, exportar y eliminar** sus datos. Diseña el borrado de cuenta desde el principio (borrado en cascada o anonimización).
4. **Consentimiento explícito** para usos no esenciales (comunicaciones comerciales, analítica no necesaria). Registra cuándo y qué se consintió.
5. **Contacto responsable**: una organización no puede extraer datos de contacto en masa. Limita el volumen de consultas y exportaciones, y registra los accesos a perfiles.
6. **Seguridad**: contraseñas con hash robusto, datos sensibles cifrados cuando proceda, sin datos personales en logs ni en URLs.
7. **Retención**: define cuánto tiempo se conservan los datos de cuentas inactivas y candidaturas.

## Qué evitar

- No almacenes categorías especiales de datos (salud, origen étnico, ideología, etc.) salvo necesidad clara y base legal.
- No uses los datos de los perfiles para fines distintos de los comunicados al usuario.
- No compartas datos con terceros (analítica, correo, IA) sin registrarlo y sin base legal.

## Checklist rápida al revisar una funcionalidad

- [ ] ¿Qué datos personales toca y para qué?
- [ ] ¿Respeta la visibilidad del perfil?
- [ ] ¿Se puede borrar o exportar lo que genera?
- [ ] ¿Hay límites contra extracción masiva?
- [ ] ¿Se registra el acceso a datos sensibles?
