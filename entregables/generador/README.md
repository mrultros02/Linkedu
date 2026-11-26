# Generador de los PDF de los entregables

```bash
npm run entregables:pdf
```

Lee los tres Markdown de `entregables/`, los maqueta con los tokens de
`docs/guia-visual.md` y escribe `entregables/pdf/*.pdf`. Es idempotente: se puede borrar la carpeta
`pdf/` entera y volver a lanzarlo.

## Qué hay aquí

| Archivo | Para qué |
|---|---|
| `generar.mjs` | El proceso completo: convertir, maquetar, imprimir y comprobar |
| `md-a-html.mjs` | Conversor de Markdown acotado a lo que usan los documentos |
| `estilos.css` | Los colores y la tipografía de la guía visual, más las reglas de impresión |
| `extras.mjs` | Los bloques que no son texto: muestras de color, logotipo, favicon, espacio de respeto y capturas |
| `fuentes/` | Inter, Manrope y JetBrains Mono autoalojadas, las mismas que sirve la aplicación |

## Tres decisiones que conviene conocer antes de tocarlo

**El conversor de Markdown es propio.** El proyecto fija versiones exactas y comitea el archivo de
bloqueo, así que añadir una dependencia para generar documentación cuesta más que escribir el
subconjunto que de verdad se usa. Si un documento necesita una marca que el conversor no entiende,
esa marca sale como texto plano: se ve, y se arregla aquí.

**Se imprime dos veces.** Los números del índice no se pueden saber antes de paginar, así que la
primera pasada sirve para averiguar en qué página cae cada sección y la segunda ya los lleva
escritos. Después se vuelve a comprobar contra el PDF definitivo: si escribir los números hubiera
cambiado la paginación, el generador avisa en lugar de entregar un índice que miente.

**Cada sección de primer nivel abre página.** Se lee mejor y, además, es lo que hace que el número
del índice sea exacto: cada página del cuerpo pertenece a una sola sección, de modo que basta mirar
con qué título empieza cada página.

## Qué comprueba, y qué no

Al terminar informa, por documento, del número de páginas, de las entradas del índice, de los
títulos que no ha sabido localizar, de los desajustes entre el índice y las páginas reales y de los
elementos cuyo contenido no cabe en su caja. Si algo de eso no es cero, termina con error.

Lo que no comprueba solo: que una figura esté donde tiene sentido, que un salto de página caiga en
buen sitio o que una captura siga contando lo que dice su pie. Eso se mira.

## Dependencias externas

`pdftotext` y `pdfinfo`, de poppler, para leer el PDF ya generado. El navegador lo pone Playwright,
que ya está en el proyecto para las pruebas.
