# Guía visual de FormaLink

Última actualización: 2026-11-18

Esta guía define cómo se ve FormaLink. Es la fuente para `frontend-dev` a la hora de construir pantallas: aplica los tokens y componentes de aquí sin necesidad de volver a preguntar. Si algo no está aquí, se consulta a `especialista-diseno` antes de inventarlo.

Stack de referencia: Next.js 16.4.6 (App Router) · React 19.3.1 · **Tailwind CSS 4.3.5** (sin `tailwind.config.ts`; los tokens viven en CSS con `@theme`) · `next/font/google`.

---

## 1. Personalidad visual y qué evita

Adjetivos: **confiable, nítida, experta, cercana (no fría), ordenada**.

Evita deliberadamente:
- El azul y la retícula de LinkedIn.
- El aspecto de panel de administración: exceso de bordes grises, tablas densas, sombras pesadas (`shadow-2xl`), degradados genéricos de "SaaS corporativo".
- Usar el color para más de una cosa a la vez (ver regla central en la sección 6).

Dirección elegida: **"Claro profesional"** — base clara (blanco / `slate-50`), texto en escala `slate`, un único color de marca discreto (verde esmeralda, no azul) y los 4 colores de sector como el único elemento "vivo" de cada pantalla. Proyecta bien en cualquier sala y cumple contraste AA con margen.

---

## 2. Tokens de color, con contraste comprobado

Todos los ratios están calculados con la fórmula de contraste relativo de WCAG 2.1. Umbral AA: **≥ 4.5:1** para texto normal, **≥ 3:1** para texto grande (≥ 24px o ≥ 19px en negrita) y para elementos de interfaz no textuales.

### Marca (no es azul: se aleja de LinkedIn)

| Token | Hex | Uso | Contraste sobre blanco |
|---|---|---|---|
| `brand-50` | `#ECFDF5` | fondos suaves (verificación, premium) | — |
| `brand-600` | `#059669` | hover de elementos grandes, iconos activos | 4.2:1 (usar solo en texto ≥ 18px/negrita o como relleno, no como texto pequeño) |
| `brand-700` | `#047857` | texto, iconos, botón primario | **5.48:1** ✓ AA |
| `brand-800` | `#065F46` | hover/active del botón primario (más oscuro que 700, para dar feedback de interacción) | **7.69:1** ✓ AA |

### Neutros (escala slate — más fría que el gris cálido de LinkedIn)

Se usa la escala `slate` que Tailwind 4 ya incluye por defecto (no hace falta redefinirla). Referencia de uso:

| Uso | Token | Hex | Contraste s/blanco |
|---|---|---|---|
| Texto principal | `slate-900` | `#0F172A` | > 15:1 |
| Texto secundario | `slate-600` | `#475569` | **7.58:1** ✓ |
| Texto deshabilitado / placeholder | `slate-400` | `#94A3B8` | no usar para texto con significado, solo decorativo/placeholder |
| Borde | `slate-200` | `#E2E8F0` | — (no es texto) |
| Fondo sutil | `slate-100` | `#F1F5F9` | — |
| Fondo de página | `slate-50` | `#F8FAFC` | — |
| Tarjetas | `white` | `#FFFFFF` | — |

### Sectores — el diferenciador principal (color + icono siempre juntos)

| Sector | Token texto/icono | Hex | Token fondo | Hex | Icono | Contraste s/blanco |
|---|---|---|---|---|---|---|
| Ciberseguridad | `sector-ciberseguridad-700` | `#9D174D` | `sector-ciberseguridad-50` | `#FFF1F2` | escudo | **7.89:1** ✓ |
| Cloud y DevOps | `sector-cloud-700` | `#0369A1` | `sector-cloud-50` | `#F0F9FF` | nube | **5.93:1** ✓ |
| Desarrollo de software | `sector-desarrollo-700` | `#C2410C` | `sector-desarrollo-50` | `#FFF7ED` | `</>` | **5.18:1** ✓ |
| Datos e IA | `sector-datosia-600` | `#7C3AED` | `sector-datosia-50` | `#F5F3FF` | red neuronal / gráfico | **5.70:1** ✓ |

Granate (no rojo puro) en Ciberseguridad a propósito: para no confundirse visualmente con el estado "error".

### Estados (distintos de los colores de sector a propósito)

| Estado | Token texto | Hex | Token fondo | Hex | Contraste s/blanco |
|---|---|---|---|---|---|
| Éxito | `success-700` | `#15803D` | `success-50` | `#F0FDF4` | **5.02:1** ✓ |
| Aviso / "te falta esta habilidad" | `warning-700` | `#B45309` | `warning-50` | `#FFFBEB` | **5.02:1** ✓ |
| Error | `error-700` | `#B91C1C` | `error-50` | `#FEF2F2` | **6.47:1** ✓ |
| Información | `info-600` | `#4F46E5` | `info-50` | `#EEF2FF` | **6.28:1** ✓ |

### Modo oscuro — no se implementa en esta versión

Decisión 4 (ver sección 9): no se construye modo oscuro ahora. Se deja documentado, verificado y listo para activar sin rehacer componentes. Contraste calculado sobre fondo `slate-900` (`#0F172A`):

| Token (variante clara "400") | Hex | Contraste s/`slate-900` |
|---|---|---|
| `brand-400` | `#34D399` | **9.28:1** ✓ |
| `sector-ciberseguridad-400` | `#FB7185` | **6.63:1** ✓ |
| `sector-cloud-400` | `#38BDF8` | **8.33:1** ✓ |
| `sector-desarrollo-400` | `#FB923C` | **7.88:1** ✓ |
| `sector-datosia-400` | `#A78BFA` | **6.56:1** ✓ |

Cuando se active el modo oscuro: usar estas variantes "400" como texto/icono sobre tarjetas `slate-800`, y las variantes "700/900" de cada color como fondo tenue de las mismas tarjetas. No activar sin volver a comprobar contraste con una herramienta antes de publicar.

---

## 3. Bloque `@theme` — copiar en `src/app/globals.css`

Tailwind 4.3.5 no usa `tailwind.config.ts`. Los tokens se declaran en CSS con `@theme`. Cada `--color-x-n` genera automáticamente las utilidades `bg-x-n`, `text-x-n`, `border-x-n`, etc. Este bloque se añade **después** de `@import "tailwindcss";` (nota para quien integre el código: este fragmento es solo de referencia en esta guía, no se ha creado ni modificado ningún archivo de código).

```css
@import "tailwindcss";

@theme inline {
  /* Tipografía (variables generadas por next/font en layout.tsx, ver sección 4) */
  --font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif;
  --font-display: var(--font-manrope), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-jetbrains-mono), ui-monospace, "SFMono-Regular", monospace;

  /* Marca */
  --color-brand-50: #ECFDF5;
  --color-brand-600: #059669;
  --color-brand-700: #047857;
  --color-brand-800: #065F46;

  /* Sectores */
  --color-sector-ciberseguridad-50: #FFF1F2;
  --color-sector-ciberseguridad-700: #9D174D;

  --color-sector-cloud-50: #F0F9FF;
  --color-sector-cloud-700: #0369A1;

  --color-sector-desarrollo-50: #FFF7ED;
  --color-sector-desarrollo-700: #C2410C;

  --color-sector-datosia-50: #F5F3FF;
  --color-sector-datosia-600: #7C3AED;

  /* Estados */
  --color-success-50: #F0FDF4;
  --color-success-700: #15803D;

  --color-warning-50: #FFFBEB;
  --color-warning-700: #B45309;

  --color-error-50: #FEF2F2;
  --color-error-700: #B91C1C;

  --color-info-50: #EEF2FF;
  --color-info-600: #4F46E5;
}

/*
  Modo oscuro (NO activar en esta versión — decisión 4, sección 9).
  Tokens ya verificados por si se añade más adelante; dejar comentados:

  --color-brand-400: #34D399;
  --color-sector-ciberseguridad-400: #FB7185;
  --color-sector-cloud-400: #38BDF8;
  --color-sector-desarrollo-400: #FB923C;
  --color-sector-datosia-400: #A78BFA;
*/
```

La escala `slate` (neutros) y el resto de utilidades estándar de Tailwind (espaciado, radios base, etc.) se usan tal cual vienen por defecto; no hace falta redeclararlas.

---

## 4. Tipografía

Carga con `next/font/google` en `src/app/layout.tsx` (fragmento de referencia; el archivo real lo crea quien monte el esqueleto del proyecto):

```tsx
import { Inter, Manrope, JetBrains_Mono } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${manrope.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
```

Con esto, `font-sans` (Inter), `font-display` (Manrope) y `font-mono` (JetBrains Mono) quedan disponibles como utilidades de Tailwind gracias al bloque `@theme` de la sección 3.

Uso de cada familia:
- **`font-sans` (Inter)**: cuerpo, UI, formularios. Es la fuente por defecto del `<body>`.
- **`font-display` (Manrope, 600/700)**: títulos, nombre de marca, botones destacados.
- **`font-mono` (JetBrains Mono, 500)**: habilidades, porcentaje de encaje, certificaciones/código.

Escala tipográfica (clases estándar de Tailwind, sin redefinir):

| Clase | Tamaño/interlineado | Uso |
|---|---|---|
| `text-xs` | 12/16 | metadatos, fecha |
| `text-sm` | 14/20 | UI secundaria, etiquetas |
| `text-base` | 16/24 | cuerpo, campos de formulario (mínimo para no disparar zoom en iOS) |
| `text-lg` | 18/28 | subtítulo de tarjeta |
| `text-xl` | 20/28 | título de sección |
| `text-2xl` | 24/32 | título de página/perfil |
| `text-3xl` | 30/36 | titulares (login, landing) |

---

## 5. Espaciado, bordes, sombras, radios, foco

- Espaciado base: escala por defecto de Tailwind (4px). Padding de tarjeta: `p-4` en móvil, `p-6` en escritorio. Separación entre tarjetas del feed: `space-y-4`.
- Contenedor de página: `max-w-6xl mx-auto px-4 sm:px-6`.
- Radios:
  - Botones/inputs: `rounded-lg` (8px)
  - Tarjetas: `rounded-2xl` (16px, deliberadamente más suave que un panel de administración)
  - Avatares/insignias/pills: `rounded-full`
- Bordes: `border border-slate-200` como recurso principal de separación visual, en vez de sombra pesada.
- Sombras: minimalistas.
  - Reposo: `shadow-sm`
  - Elevado (menú, modal, dropdown): `shadow-md` / `shadow-xl`
  - No usar `shadow-2xl`: se ve plano y anticuado proyectado.
- Foco de teclado (no negociable, en todo elemento interactivo): `focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2`. Nunca `outline-none` sin este sustituto. Implementado también de forma centralizada en `globals.css` (`:focus-visible` dentro de `@layer base`), para que todo elemento lo tenga aunque el componente no repita las clases de Tailwind; no hace falta quitarlo si ya está puesto a mano en algún sitio.

---

## 6. Componentes clave

**Regla de diseño central**: el color se reserva para el **sector**. El tipo de publicación y el nivel de habilidad se distinguen por **icono + etiqueta de texto + estructura**, no por un color propio, para no diluir el único código de color que importa de verdad en el producto.

### Tarjeta de publicación (plantilla común + variación por tipo)

```
┌──────────────────────────────────────────────┐
│ (avatar) Nova Security  🛡 Ciberseguridad ✓   hace 2h │
│ 🔍 BÚSQUEDA ABIERTA                            │  ← icono+etiqueta, sin color propio
│ Buscamos formador/a de Pentesting avanzado...  │
│ [Pentesting] [OSCP] [Redes] [+2]               │
│ ┌────────────────────────────┐                 │
│ │ Tu encaje: 80 % ▓▓▓▓░       │                 │
│ │ ✓ Coincide: Pentesting, OSCP│                 │
│ │ ⚠ Te falta: Terraform       │                 │
│ └────────────────────────────┘                 │
│ [ Postularme ]      ♥ 12   💬 3                │
└──────────────────────────────────────────────┘
```

- Shell: `bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3`
- Etiqueta de sector (en cabecera, siempre presente): `inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium bg-sector-ciberseguridad-50 text-sector-ciberseguridad-700` (sustituir `ciberseguridad` por el sector correspondiente).
- Etiqueta de tipo (solo si no es texto libre): `text-xs font-semibold uppercase tracking-wide text-slate-500` + icono 16px `text-slate-500`.
  - **Texto libre**: sin etiqueta de tipo (caso más común, se queda "neutro").
  - **Novedad de curso**: mini-tarjeta interior con nombre del curso + modalidad (`bg-slate-50 rounded-xl p-3`).
  - **Búsqueda de empresa**: indicador de encaje (ver más abajo) + botón "Postularme".
  - **Logro/certificación**: chip tipo diploma con `border-l-4 border-brand-600` (único uso del color de marca fuera de botones/verificación, para marcar "logro destacado").

### Tarjeta de perfil

Franja superior `h-2` con el color del sector de la persona/empresa (`bg-sector-{sector}-700`), en vez de la gran foto de portada de LinkedIn: mismo efecto de identidad, sin copiar el formato. Avatar superpuesto, nombre (`font-display font-700 text-2xl`), titular (`text-slate-600`), pill de sector, distintivo de verificado si aplica, chips de habilidad con nivel, botones Seguir/Conectar/Mensaje.

### Indicador de encaje

Nunca solo color: siempre número + barra + lista textual.

- **Compacto** (listas/búsqueda): `80%` (`font-mono font-medium text-slate-900`) + barra `bg-slate-200 rounded-full h-2` con relleno `bg-brand-600 rounded-full h-2` proporcional al porcentaje. Un solo matiz (verde marca), nunca semáforo rojo/ámbar/verde: chocaría con el granate de Ciberseguridad y añadiría un tercer sistema de color.
- **Expandido**: "Encajas al 80 %" (`text-lg font-display font-semibold`) + lista "✓ Coincide" (icono check, `text-success-700`) + lista "⚠ Te falta" (icono aviso, `text-warning-700`, reutiliza el estado "aviso").

### Etiqueta de habilidad con nivel

`inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-sm font-mono text-slate-700`. Nivel como puntos: `●●●○` (`text-slate-700` relleno, `text-slate-200` vacío), en vez de estrellas o número, para que el chip se lea de un vistazo y a distancia (proyector). Ejemplo: `Kubernetes ●●●○`.

### Distintivo de verificado

Icono de escudo con check, `fill-brand-600`, 16px, junto al nombre de la empresa, con `aria-label="Empresa verificada por dominio"`. Única excepción donde el color de marca se usa como icono semántico: la verificación es la promesa de la marca.

### Avatar con iniciales

`rounded-full` con fondo `bg-sector-{sector}-50` y texto `text-sector-{sector}-700` (en vez de un gris genérico): refuerza la identidad de sector incluso antes de que exista una foto. Tamaños: 32px (lista), 40px (feed), 48-64px (tarjeta de perfil). Empresas o perfiles sin sector claro: `bg-slate-100 text-slate-700`.

### Botones

- Primario: `bg-brand-700 text-white hover:bg-brand-800 focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 rounded-lg px-4 py-2 text-sm font-semibold`
- Secundario: `bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg px-4 py-2 text-sm font-semibold`
- Enlace: `text-brand-700 font-medium hover:underline`
- Destructivo: `bg-white text-error-700 border border-error-50 hover:bg-error-50 rounded-lg px-4 py-2 text-sm font-semibold`
- Deshabilitado: `bg-slate-100 text-slate-400 cursor-not-allowed`

### Formularios

- Input: `rounded-lg border border-slate-300 px-3 py-2 text-base text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/30`
- Label: `text-sm font-medium text-slate-700 mb-1`
- Error: `text-sm text-error-700 mt-1` + input con `border-error-700`
- Texto de ayuda: `text-xs text-slate-500`
- Todo campo de formulario (incluidos `<select>`) lleva `text-base`, nunca `text-sm`: por debajo de 16px, Safari de iOS hace zoom automático al enfocar. `Campo` ya lo documenta en un comentario; cualquier campo nuevo debe copiar ese criterio.

### Buscador global y desplegable de sector (barra superior)

Decisión de producto (`docs/producto.md`): el filtro de sector ya no vive en pastillas de la columna izquierda ni en una fila deslizable en móvil (lo que decía esta guía antes). Vive en la barra superior, junto al buscador de texto, y el mismo valor filtra a la vez el feed y la búsqueda.

- Fila: `flex flex-1 items-center gap-2`, dentro de `BarraSuperior`.
- Buscador de texto: igual que cualquier input (`text-base`, ver arriba); envía a `/buscar` arrastrando el sector elegido.
- Desplegable de sector: mismo aspecto que un input (`rounded-lg border border-slate-300 bg-white px-2 py-2 text-base text-slate-700`), con la opción "Todos los sectores" seguida de los 4 sectores por nombre. Al cambiarlo, recarga la pantalla actual con `?sector=...` en la URL, así que el filtro se conserva al paginar o cambiar de pantalla.
- El sector elegido aquí **no** usa el color propio de cada sector en el propio desplegable (es un control neutro de interfaz): el color de sector se reserva, como siempre, para identificar publicaciones y perfiles, no para decorar el filtro.

### Pastillas de sector — ahora solo en formularios (registro, edición)

El componente de pastillas (`SelectorSector`) ya no es un filtro: es la forma de **elegir** sector al registrarse o editar un perfil. Radio/checkbox real oculto solo visualmente (`sr-only`, nunca `display:none`, para que el lector de pantalla siga anunciando marcado/no marcado); aspecto `inline-flex items-center gap-1.5 rounded-full border-2 border-transparent px-3 py-1.5 text-sm font-medium`, con `peer-checked:border-current peer-checked:font-semibold` — el grosor y el borde confirman la selección sin depender solo del color — y fondo/texto con `estiloSector(...).etiqueta`.

### Compositor ("¿Qué quieres compartir?")

Tarjeta fija al principio de la columna central, encima del feed (ancla `id="compositor"`, a la que apunta el botón "+" de la barra inferior en móvil). No tiene versión colapsada: se muestra siempre completa, con o sin sesión.

- Con sesión: `<h2 class="font-display text-lg font-semibold text-slate-900">` + textarea (`text-base`) + campo de URL de imagen opcional (`text-base`, no `text-sm`) + botón `Boton` primario "Publicar".
- Sin sesión (invitado): el mismo marco, con un `<textarea>` de muestra deshabilitado y atenuado (`aria-hidden`, no es información real) y, debajo, el patrón "Crea cuenta para esto" en vez del botón de publicar.

### Patrón "Crea cuenta para esto" (invitado)

Toda acción que pide cuenta — me gusta, comentar, conectar, seguir, publicar, postularse — usa el mismo componente puente (`AccionConCuenta`) en el sitio exacto donde iría la acción real. En vez de desactivar el control (gris, candado), se sustituye por un enlace a `/registro`: `inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-50 hover:underline`. El texto siempre dice qué se gana ("Postularme", "Comentar", "Crear cuenta para publicar"), nunca solo "Inicia sesión": es una invitación, no un aviso de que algo está bloqueado.

Para la columna izquierda del invitado (ver más abajo) y para la tarjeta del compositor, la invitación sube de categoría a botón primario (`Boton`), porque ahí es la llamada a la acción principal de la pantalla, no una acción secundaria dentro de una publicación.

### Tarjeta de perfil propio (arriba de la columna derecha, versión mini)

Versión condensada de la "Tarjeta de perfil" de más arriba, pensada para la columna lateral de 300px de la portada:

- Con sesión: franja de sector `h-2` a sangre (se cancela el padding de `Tarjeta` con `-m-4 sm:-m-6` para que la franja llegue al borde) + avatar 64px (`tamano="lg"`) + nombre + titular + pill de sector + conexiones; en cuenta premium, además, visitas al perfil.
- **La foto y el nombre son un enlace al perfil público propio** (`group` + `group-hover:underline` en el nombre), y debajo de todo hay un **botón secundario a ancho completo "Ver mi perfil"**: el enlace de la cabecera lo encuentra quien lo intuye, el botón lo ve todo el mundo.
- Invitado: no hay mini-tarjeta de perfil — se sustituye por una invitación a registrarse con el mismo patrón que el resto de la pantalla (beneficio concreto + botón primario "Crear cuenta"), nunca un hueco vacío ni un bloqueo.

### Sugerencias (debajo de mi perfil, en la columna derecha)

Hasta tres bloques, siempre en este orden porque el primero es el diferenciador del producto:
1. "Búsquedas en las que encajas", con el indicador de encaje.
2. "Formadores de tu sector", con botón "Conectar".
3. "Empresas de tu sector", con botón "Seguir".

Cada bloque es una `Tarjeta` independiente con su propio `<h2 class="font-display text-base font-semibold text-slate-900">`. Solo se muestra a quien tiene cuenta.

**Cuenta de empresa**: ve los bloques 2 y 3 **sin botones**. El bloque 1 no aplica (el encaje mide cuánto cumple un profesional lo que pide una empresa, no al revés), y conectar y seguir son acciones de profesional; la acción de una empresa sobre un formador es escribirle, y llega con la mensajería.

### Panel de filtros (búsqueda)

Tarjeta con un formulario GET: todo lo que se elige acaba en la URL, así que no hay estado oculto ni botón de "limpiar" que haga magia.

- **Habilidades ya exigidas**: pastilla `rounded-full border-2 border-slate-500 bg-slate-50 font-mono font-semibold text-slate-900` con una **✕** que es un enlace a la misma búsqueda sin esa habilidad. El borde grueso y el texto fuerte son lo que distingue "aplicado" de "sin marcar", igual que en `SelectorSector`: el color sigue reservado al sector, y dos grises no se distinguen a distancia de proyector.
- **Lista de habilidades para añadir**: `<details>` con `<fieldset>` de casillas reales visibles (`accent-brand-700`), cada una en una pastilla de `min-h-11`. Abierto cuando hay un sector elegido (6 o 7 habilidades) o ya hay alguna exigida; la lista va acotada con `max-h-72 overflow-y-auto`, porque sin sector son 26.
- **Encaje mínimo**: `<select>` como cualquier campo (`text-base`, `min-h-11`), con "Cualquiera" como primera opción.
- Los enlaces de escape ("Quitar filtros", "Quitar el encaje mínimo") son enlaces de texto, pero con `inline-flex min-h-11 items-center` para cumplir el objetivo táctil.

### Paginación

Compartida por feed y búsqueda: "← Anterior", "Página N de M" y "Siguiente →". Los dos enlaces llevan `min-h-11`: paginar es de lo que más se hace con el pulgar.

### Mensajería

- **Lista de conversaciones**: tarjeta por conversación con avatar, nombre, último mensaje recortado y fecha relativa. Lo no leído se marca con **número en pastilla `bg-brand-700` + texto en negrita**, nunca solo con un punto de color.
- **Hilo**: mis mensajes a la derecha con fondo `bg-brand-50`, los suyos a la izquierda con `bg-slate-100`. Además de posición y color, **cada burbuja dice quién escribe y cuándo** (`Tú · hace 5 min`): el color no es el único portador de significado.
- **Botón "Escribir"**: tres estados y ninguno es un botón gris desactivado — invitado (enlace a crear cuenta), sin permiso (una frase con lo que falta: "Conecta con esta persona para poder escribirle") y permitido (botón, que pone "Ver conversación" si ya existe).

### Decidir sobre una postulación

En la ficha de cada persona, a la derecha, junto a "Ver perfil" y "Escribir":

- Sin decidir: **"Descartar"** (secundario) y **"Aceptar"** (primario), en ese orden — la acción que avanza, la última y la más visible.
- Ya decidida: la etiqueta de estado arriba (`success` para aceptada, `slate` para descartada) y un botón **"Deshacer"**. Nunca se queda sin salida.

Los estados se nombran desde `src/lib/estado-postulacion.ts`, con dos redacciones: la de la empresa ("Aceptada") y la del profesional ("Te han aceptado"). Una decisión no se comunica solo con color: siempre lleva su palabra.

### Formulario de edición de perfil

Dos tarjetas (los datos y las habilidades) y un botón primario "Guardar cambios" fuera de ellas, con el aviso de resultado al lado: `text-success-700` al guardar, `text-error-700` si algo falla.

- Las **pastillas de sector** (`SelectorSector`) son aquí la forma de elegir sector, igual que en el registro.
- Las **habilidades** son una fila por habilidad: nombre en `font-mono` y un `<select>` de nivel con "No la tengo" como primera opción. No hay casillas: un solo control por fila dice a la vez si la tienes y cuánto.
- El aviso de que un cambio va a costar el **distintivo de verificación** aparece en cuanto se escribe la web nueva, en el bloque de aviso (`border-warning-700/20 bg-warning-50 text-warning-700`), no después de guardar.

### Barra inferior (móvil)

Patrón de app social (decisión 8 de la sección 9), `fixed inset-x-0 bottom-0`, con objetivos táctiles `min-h-11 min-w-11` ya aplicados correctamente: es la referencia a copiar en cualquier otro botón de la pantalla que no llegue a 44×44px. El botón central de publicar lleva el único fondo `bg-brand-700` de la barra, para marcar la acción principal. Enlaza a Inicio, Buscar, Publicar, Mensajes y Mi perfil.

El **número de mensajes sin leer** vive solo en la barra superior, que también se ve en móvil: dos avisos del mismo dato en la misma pantalla sobran.

---

## 7. Estructura de pantalla

La portada (feed social, `docs/producto.md`) es la pantalla de referencia de esta sección; el resto de pantallas reutilizan la misma barra superior y los mismos puntos de corte.

### Barra superior (todas las pantallas, con sesión o como invitado)

Fija (`sticky top-0`): logo, buscador global con desplegable de sector integrado (ver sección 6) y, a la derecha, el estado de la cuenta — avatar + nombre + "Cerrar sesión" con sesión, o "Estás como invitado" + botón "Crear cuenta" sin ella.

### Escritorio: 2 columnas, en un solo punto de corte

- **A partir de 1024px** (`lg:`) y en adelante: `grid-cols-[minmax(0,1fr)_300px]` dentro de un contenedor `max-w-6xl`.
  - **Izquierda, ancha**: compositor + feed con los 4 tipos de publicación mezclados, paginado de 20 en 20.
  - **Derecha, 300px, fija/sticky**: arriba la tarjeta de mi perfil (o la invitación a registrarse si soy invitado) y debajo las sugerencias de mi sector.
- **Un solo punto de corte, y nombrado**: no se mezclan `lg:` y `min-[1180px]:` sobre la misma propiedad. Antes la portada lo hacía y la columna derecha no llegaba a su sitio **en ningún ancho** (ver `docs/decisiones-tecnicas.md`, "Trampa de Tailwind 4").
- **Proyector**: con el corte en 1024px, un proyector a 1280×720 mantiene las dos columnas con margen de sobra. Ya no hace falta el aviso de maximizar la ventana que había con el corte de 1280px.

### Móvil (por debajo de 1024px): columna única

- Misma barra superior que en escritorio (logo + buscador + selector de sector + cuenta); no hay una versión reducida de la barra para móvil.
- Compositor y feed en una sola columna; el compositor **no** se colapsa en una barra breve: se muestra siempre completo, encima del feed.
- La columna de sugerencias no se muestra en móvil (todavía no tiene una pantalla propia a la que mover ese contenido).
- **Barra inferior fija** (ver sección 6), con los objetivos táctiles de 44×44px aplicados.

### Búsqueda: dos columnas, con los resultados primero en móvil

`/buscar` no copia la retícula de la portada: tiene **filtros (300px, fijos/sticky) + resultados**, en un solo punto de corte (`lg:`, 1024px). No usa el corte de 1280px de la portada, así que no corre el riesgo de proyector de aquella.

En **móvil** el orden del DOM cambia a propósito (contenedor `flex flex-col` con `order-*`, que vuelve a rejilla en `lg:`): **título → resultados → filtros**. El panel de filtros es alto, y dejarlo delante obliga a recorrerlo entero antes de ver si hay o no formadores, que es a lo que se viene. Para compensar, bajo el título hay un enlace "Ir a los filtros" visible solo en móvil, que dice cuántas habilidades hay exigidas.

### Invitado

Misma estructura de columnas que con sesión, según el ancho disponible, con dos diferencias: la columna izquierda se sustituye por una invitación a registrarse, y cada acción que pediría cuenta en el centro o en el feed se sustituye por el patrón "Crea cuenta para esto" (sección 6). El invitado ve todo el contenido del feed, los perfiles públicos y las búsquedas; no ve datos de contacto.

---

## 8. Accesibilidad (no negociable)

1. Contraste texto normal ≥ 4.5:1, texto grande ≥ 3:1 — todos los colores de esta guía ya verificados sobre blanco (y los de modo oscuro, sobre `slate-900`, para cuando se active).
2. El color nunca es el único portador de significado: encaje siempre con % + texto; coincide/falta siempre con icono + texto; sector siempre con icono + nombre, no solo color (daltonismo).
3. Foco de teclado visible siempre (`focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2`), nunca `outline-none` sin sustituto.
4. Texto mínimo 16px (`text-base`) en campos de formulario (evita el zoom automático de iOS) y 14px (`text-sm`) en cualquier texto de interfaz.
5. Objetivos táctiles ≥ 44×44px en móvil (iconos de la barra inferior, botones de acción). La barra inferior (sección 6) ya lo cumple con `min-h-11 min-w-11`: es la referencia a copiar en cualquier botón que no llegue a esa medida.
6. Un solo `<h1>` por página, jerarquía de encabezados sin saltos; iconos funcionales con `aria-label`, decorativos con `alt=""`.
7. Errores de formulario anunciados (`aria-describedby`), no solo color rojo.
8. Respetar `prefers-reduced-motion` (transiciones de 150-200ms, nada decorativo si el usuario lo ha desactivado).

---

## 9. Decisiones tomadas

1. **Dirección visual**: "Claro profesional" (base clara, un solo color de marca, sector como único color vivo). Elegida por verse mejor en proyector con luz ambiente y ser más fácil de mantener en contraste AA que una dirección oscura.
2. **Color de marca**: esmeralda `#047857`. Elegido por alejarse más del azul de LinkedIn que una alternativa índigo, dejando la familia azul/violeta libre para los sectores.
3. **Colores de sector**: granate (Ciberseguridad), cian (Cloud y DevOps), naranja (Desarrollo), violeta (Datos e IA), tal como en la tabla de la sección 2. Verificados sin colisión con la marca ni con los estados.
4. **Modo oscuro**: no se construye en esta versión, para invertir el tiempo en funcionalidad. Tonos "400" ya verificados y documentados en la sección 2 y comentados en el `@theme` de la sección 3, listos para activar después sin rehacer componentes.
5. **Tipografías**: Inter (cuerpo) + Manrope (títulos) + JetBrains Mono (datos técnicos). Coste de implementación mínimo con `next/font`.
6. **Distinción del tipo de publicación**: icono + etiqueta de texto, sin color propio, para no competir con el color de sector (el diferenciador principal del producto).
7. **Fondo del avatar de iniciales**: teñido con el color del sector de la persona, para reforzar la identidad de sector incluso sin foto.
8. **Navegación móvil**: barra inferior de 5 iconos, estilo app social, en vez de un menú superior tipo LinkedIn, para marcar más diferencia y ser más usable con el pulgar.
11. **Portada a dos columnas** (antes tres): el feed se queda con todo el ancho útil a la izquierda, y mi perfil y las sugerencias se apilan en una sola columna derecha de 300px. Da más sitio a lo que se lee, deja un único punto de corte y quita el riesgo de proyector del corte de 1280px.
9. **Filtro de sector**: pasa de las pastillas (columna izquierda en escritorio, fila deslizable en móvil) a un buscador global con desplegable de sector (Todos + 4) en la barra superior, que filtra feed y búsqueda a la vez (`docs/producto.md`). Las pastillas de color quedan solo para *elegir* sector en formularios (registro, edición), nunca como filtro, para no tener dos mecanismos de sector en la misma pantalla.
10. **Invitado**: ninguna acción que pida cuenta se desactiva (gris, candado); todas se sustituyen por un enlace a crear cuenta en el mismo lugar de la pantalla, con un texto que dice qué se gana. Transmite invitación, no restricción.
