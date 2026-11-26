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

## Cuatro decisiones que conviene conocer antes de tocarlo

**El conversor de Markdown es propio.** El proyecto fija versiones exactas y comitea el archivo de
bloqueo, así que añadir una dependencia para generar documentación cuesta más que escribir el
subconjunto que de verdad se usa. Si un documento necesita una marca que el conversor no entiende,
esa marca sale como texto plano: se ve, y se arregla aquí.

**Se imprime dos veces.** Los números del índice no se pueden saber antes de paginar, así que la
primera pasada sirve para averiguar en qué página cae cada sección y la segunda ya los lleva
escritos. Después se vuelve a comprobar contra el PDF definitivo: si escribir los números hubiera
cambiado la paginación, el generador avisa en lugar de entregar un índice que miente.

**La portada se imprime aparte y luego se pega.** El encabezado y el pie los pinta el navegador en
todas las páginas o en ninguna, así que la portada se imprime sola y sin ellos, el resto se imprime
de la página 2 en adelante con los suyos, y los dos archivos se unen con `qpdf` o, si no está, con
`pdfunite`. Al imprimir un rango el navegador conserva la numeración del documento completo: la
portada no lleva número, pero sí cuenta como página, de modo que el pie de la segunda página dice
«2 / 27» y los números del índice siguen siendo los reales.

**Cada sección de primer nivel abre página.** Se lee mejor y, además, es lo que hace que el número
del índice sea exacto: cada página del cuerpo pertenece a una sola sección, de modo que basta mirar
con qué título empieza cada página.

## Qué comprueba, y qué no

Al terminar informa, por documento, del número de páginas, de las entradas del índice, de los
títulos que no ha sabido localizar, de los desajustes entre el índice y las páginas reales y de los
elementos cuyo contenido no cabe en su caja. Si algo de eso no es cero, termina con error.

Sobre el PDF ya unido comprueba además que la portada no lleva encabezado ni número, que cada
página siguiente lleva el suyo y que el número del pie es el de verdad; y lee el índice impreso
entrada por entrada para confirmar que cada número coincide con el que lleva al pie la página en la
que empieza esa sección. Así, si unir los dos archivos descolocara la numeración, no se entregaría.

Lo que no comprueba solo: que una figura esté donde tiene sentido, que un salto de página caiga en
buen sitio o que una captura siga contando lo que dice su pie. Eso se mira.

## Dependencias externas

`pdftotext` y `pdfinfo`, de poppler, para leer el PDF ya generado, y `qpdf` o `pdfunite` para unir
la portada con el resto. `pdfunite` también es de poppler, así que quien ya tenga `pdftotext` no
necesita instalar nada más. El navegador lo pone Playwright, que ya está en el proyecto para las
pruebas.
