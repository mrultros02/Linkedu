# Plan de monetización — LinkEdu

**Autor:** Ángel Rosales Gálvez
**Fecha:** 26-11-2026
**Versión del producto:** primera versión (aplicación en local, sin publicar)

> **Antes de leer la tabla de precios, un aviso que vale para todo el documento:** hoy **no se cobra
> nada a nadie**. No hay pasarela de pago, ni facturación, ni forma de contratar el plan premium. El
> precio de 15 € está publicado como **orientativo** y los planes se asignan a mano en los datos
> iniciales. Este documento describe el modelo con el que se pretende monetizar LinkEdu, no un
> producto que esté hoy a la venta.

---

## 1. Modelo freemium

LinkEdu es freemium con **una sola frontera de pago**: un plan gratuito que no caduca para los dos
públicos y un plan premium que **solo pueden tener las cuentas de empresa**.

### 1.1 Qué es gratis, y por qué

| Es gratis | Por qué |
|---|---|
| Todo lo que usa un formador o creador de contenido | Son **la oferta**. Sin ellos la empresa no tiene a quién buscar, así que son el lado que hay que llenar primero |
| El feed con sus cuatro tipos de publicación: publicar, dar me gusta y comentar | Es lo que hace que la red parezca viva; cobrar por ello vaciaría el producto |
| El buscador en sus dos pestañas, formadores y empresas, con el filtro de sector | Sin búsqueda no hay producto que vender |
| El indicador de encaje, explicado habilidad por habilidad | Es lo único que distingue a LinkEdu. La propia tabla de precios lo dice: «el encaje no se vende, es el producto» |
| Publicar y cerrar búsquedas, **sin límite**, también en gratuito | Cada búsqueda publicada es contenido que atrae formadores: limitarlas cerraría el grifo de la demanda |
| El distintivo de verificación por dominio | Si se compra, deja de significar nada (apartado 6.2) |
| Ver las postulaciones recibidas ordenadas por encaje, aceptarlas o descartarlas | Es el cierre del flujo principal; detrás de un muro de pago el producto no se podría ni probar |
| Mirar sin cuenta: feed, perfiles públicos y búsquedas | Primera impresión sin registro, y sin datos de contacto a la vista |

### 1.2 Qué es de pago

Hoy, exactamente **dos cosas**, las dos de la cuenta de empresa:

1. La **lista** de quién ha visitado su perfil. El **número** de visitas lo ve cualquier cuenta,
   gratis.
2. **100 conversaciones nuevas al mes** en lugar de 15.

Hay una tercera decidida y sin construir: exportar a CSV las postulaciones de una búsqueda
(apartado 6.1).

### 1.3 Por qué el premium es solo de empresa

Está decidido el 19 de noviembre de 2026 y el razonamiento es el siguiente:

- **Los formadores son la oferta.** Sin ellos, la empresa no tiene a quién buscar. Cobrarles pronto
  frena justo el lado que hay que llenar primero.
- **Su única función de pago habría sido la lista de visitas**, y en una red recién nacida esa lista
  tiene dos o tres nombres. Vender un plan cuyo contenido es casi un estado vacío quema la confianza
  del lado más frágil por un ingreso que no llega.

Esto cerró un riesgo que estaba abierto —el freemium para profesionales— y una de las preguntas
abiertas del producto. La consecuencia ya está aplicada en el código: un profesional ve su lista de
visitas siempre, sin plan de pago. La comprobación de plan solo se exige cuando el tipo de cuenta es
empresa.

---

## 2. Los dos públicos

LinkEdu es una **red de dos lados**: la empresa de formación es la demanda y el formador o creador
de contenido es la oferta. Cada lado solo tiene valor si el otro está poblado.

### 2.1 La empresa de formación

- **Qué gana.** Perfil de empresa con sus sectores, distintivo de verificación por dominio,
  búsquedas publicadas sin límite, postulaciones ordenadas por encaje con qué coincide y qué falta,
  aceptar o descartar con posibilidad de deshacer, mensajería según la tabla de permisos, y el
  número de visitas a su perfil.
- **Qué paga.** Nada en gratuito. Si contrata premium, cuando se pueda: 15 € por cuenta y mes con
  el IVA incluido. Lo que compra es la **lista** de visitas y **100 conversaciones nuevas al mes**
  en lugar de 15.
- **Por qué paga ella.** Es quien obtiene un resultado medible —encontrar al formador— y quien ya
  tiene presupuesto para buscar perfiles. El premium no le da acceso: le da **volumen** (más
  conversaciones) e **información** (quién la está mirando).

### 2.2 El formador o creador de contenido

- **Qué gana.** Perfil con titular, resumen, sector, ubicación, disponibilidad, habilidades con
  nivel y control de quién puede ver su perfil —cualquiera, solo empresas verificadas o nadie—; su
  encaje en cada búsqueda abierta; postularse y seguir el estado de cada candidatura (enviada,
  vista, aceptada o descartada); escribir a sus conexiones, a las empresas que sigue y a aquellas a
  cuyas búsquedas se ha postulado, sin límite mensual; y la lista completa de quién ha visto su
  perfil.
- **Qué paga.** Nada, nunca. No existe plan premium para profesionales.

### 2.3 Por qué la asimetría es deliberada

- **El lado escaso al arrancar es la oferta.** Una empresa que entra y no encuentra formadores de su
  especialidad se va y no vuelve; un formador que entra y ve pocas búsquedas puede quedarse mirando.
  El coste de entrada del lado escaso tiene que ser cero.
- **La monetización sigue al valor realizado, no al esfuerzo.** El formador aporta el inventario; la
  empresa lo consume.
- **Resuelve además un problema de percepción.** Cuatro filas de la tabla de precios dicen «Igual:
  los formadores no pagan» precisamente para que nadie del lado de la oferta lea la tabla como la
  antesala de un muro de pago futuro.

---

## 3. Planes y precios

### 3.1 Las dos cabeceras de plan, tal como se publican

- **Gratuito** — `0 €, sin caducidad`
- **Premium** — `15 € por cuenta y mes, IVA incluido · solo cuentas de empresa`

### 3.2 Las diferencias reales

| Qué cambia | Gratuito | Premium |
|---|---|---|
| Conversaciones **nuevas** al mes (empresa a formador sin relación previa) | 15 | **100** |
| Quién ha visto tu perfil, en una cuenta de empresa | **El número** de visitas | **La lista completa**: quién ha entrado y cuándo |

Los dos valores están en el código y no solo en el documento: el límite de conversaciones es una
constante con prueba unitaria, y la comprobación de plan para la lista de visitas vive en la consulta
que la devuelve.

### 3.3 Lo que el premium no cambia

El feed, el buscador en sus dos pestañas, el indicador de encaje, el modo invitado, el perfil de
empresa, el distintivo de verificación, el número de búsquedas que se pueden publicar, las
postulaciones recibidas y su orden por encaje, y absolutamente todo lo del lado del formador.

Por eso la tabla de precios de la página de bienvenida lleva un aviso **encima**, no debajo: doce
celdas que dicen «Igual» se leen como engaño si no se anticipan.

> **Hoy el premium cambia dos cosas**, las dos de la cuenta de empresa: ver la lista de quién ha
> visitado tu perfil y abrir 100 conversaciones nuevas al mes en lugar de 15. El resto de la tabla
> es igual en los dos planes, y lo decimos antes de que lo cuentes tú.

### 3.4 El precio: 15 € con el IVA incluido

- **Precio final publicado:** 15,00 € por cuenta y mes.
- **Desglose:** 12,40 € de base + 21 % de IVA = 15,00 €.
- **Cómo se enseña:** el número grande es el 15 €, y la base de 12,40 € va en letra pequeña pegada
  justo debajo, no al pie del bloque.

**Por qué «por cuenta y mes» y no «por usuario».** En LinkEdu una empresa es una cuenta: no hay
cuentas de equipo, ni invitaciones, ni varios usuarios bajo una misma empresa. Decir «por usuario»
describiría un modelo de asientos que el producto no tiene y abriría una pregunta sin respuesta: «¿y
si somos tres?».

**Por qué no «desde 15 €».** «Desde» implica una escala de planes con un suelo y tramos por encima.
Aquí hay dos planes y uno es gratis: no hay nada por encima de 15 €, así que «desde» sería
literalmente falso y haría sospechar de un precio real más alto.

**El detalle legal.** El artículo 60 del Real Decreto Legislativo 1/2007, texto refundido de la Ley
General para la Defensa de los Consumidores y Usuarios, obliga a informar del precio final completo,
impuestos incluidos, también en la publicidad. De ahí dos decisiones: que el número que se anuncia
sea el final con IVA y que el desglose se lea en el mismo golpe de vista que el precio. Matiz
anotado al decidirlo: el premium es para empresas, que no son consumidoras a efectos de esa norma,
así que en rigor no habría derecho de desistimiento de 14 días; aun así se enseña el precio final
con IVA, porque evita tener que discutir si un formador autónomo con empresa propia es o no
consumidor.

### 3.5 Qué cuenta como «conversación nueva»

Es el punto más fácil de malinterpretar del plan, así que va completo:

- Cuentan **solo** las conversaciones que **abre la empresa** con un formador **sin relación
  previa**.
- **No cuentan** las que abre con quien ya la sigue o se ha postulado a una de sus búsquedas.
- **Responder no cuenta**: dentro de una conversación que ya existe se puede escribir siempre.
- Tampoco cuentan las conversaciones entre dos empresas, que ya exigen alianza o seguimiento.
- Se cuenta por **mes natural**.
- Se decide **al crear la conversación** y no se recalcula después: si una conversación contó al
  abrirse, sigue contada aunque ese formador empiece luego a seguir a la empresa.
- Requisito aparte del plan: para escribir a un formador sin relación previa hay que estar
  **verificada**. Sin verificar, una empresa solo puede escribir a quien se haya postulado a una de
  sus búsquedas. **La verificación no la da el premium.**

Los 15 € son una decisión tomada, no una cifra validada: no hay ninguna conversación con empresas
reales documentada, así que la disposición a pagar por este premium concreto sigue siendo una
hipótesis (apartado 10).

---

## 4. Comparación con la competencia

Ninguna de las alternativas que se usan hoy está construida para la relación concreta que cubre
LinkEdu: empresa de formación con formador de su misma especialidad. Lo que sigue es qué resuelve
cada una, qué no resuelve y en qué se diferencia LinkEdu.

| Alternativa | Qué resuelve | Qué no resuelve | Diferencia de LinkEdu |
|---|---|---|---|
| **LinkedIn y LinkedIn Recruiter** | Es la red profesional de referencia y el primer sitio al que recurre cualquiera. Recruiter ofrece filtros avanzados y, desde 2026, una capa de IA que traduce una descripción en lenguaje natural a filtros y etiqueta la relevancia de cada candidato como alta, media o baja | Las habilidades son declaradas o inferidas de la trayectoria laboral, no comparadas contra lo que pide una búsqueda publicada. El perfil se organiza por puestos y empresas, sin lugar propio para cursos impartidos o creados. Recruiter es una herramienta de pago orientada a contratar empleados en volumen | El sector como eje de todo, el perfil propio de formador y un encaje explicado habilidad por habilidad, visible para las dos partes |
| **Portales de empleo generalistas** (InfoJobs y similares) | Procesos de contratación formales: publicación de oferta, recepción de candidaturas y criba | La relación empresa-empleado con contrato, no la colaboración puntual o recurrente con un formador externo. Sin taxonomía de habilidades ligada a un cálculo de encaje | No es un portal de empleo: la relación puede ser una postulación, una conexión, un seguimiento o una conversación |
| **Plataformas de freelance** (Malt, Upwork) | Marketplaces de perfiles independientes por habilidad o etiqueta, con curación de perfiles y gestión del encargo. Malt tiene presencia consolidada en España y una categoría propia de «Formación» | Son generalistas por disciplina y no toman un sector tecnológico como eje ni calculan encaje por habilidades exigidas. Su modelo cobra comisión por encargo, más cerca de la intermediación de proyectos que de una red profesional | No cobra comisión por colaboración ni intermedia encargos: es una red de relación continuada con el sector como filtro de entrada |
| **Marketplaces de cursos** (Udemy, Coursera, Domestika) | Conectan a un creador de contenido con estudiantes que compran el curso ya grabado | El cliente final es el estudiante, no una empresa de formación que busca a quien contratar. No hay canal para que una academia encuentre a un formador y le encargue trabajo a medida | No vende cursos a estudiantes: conecta empresas con formadores. El curso es un dato del perfil, no el producto que se transacciona |
| **Marketplaces específicos de formadores** | — | No se ha localizado uno con presencia relevante en España dedicado a conectar formadores tecnológicos con empresas de formación por sector y con un indicador de encaje | Es el hueco que LinkEdu ocupa |

Los cuatro diferenciadores de LinkEdu —el sector como eje, el perfil de formador y no de empleado,
la verificación por dominio y el encaje explicado— están **todos en el plan gratuito**. La
competencia no se gana con el premium: se gana con lo que cualquiera obtiene sin pagar.

Conviene señalar la diferencia más clara frente a la alternativa más fuerte: LinkedIn Recruiter
etiqueta la relevancia de un candidato de forma interna, sin exponer ese cálculo al candidato ni
explicar en qué se basa. LinkEdu enseña el porcentaje y la lista de qué coincide y qué falta a las
dos partes, y ordena por él.

**Fuentes de este apartado:** página oficial de LinkedIn Recruiter
(<https://business.linkedin.com/hire/recruiter>); categoría «Formación» de Malt España
(<https://www.malt.es/s/tags/formacion-59ca869a6e6c295df40aa55e>); categoría «Training &
Development Professionals» de Upwork
(<https://www.upwork.com/hire/training-development-freelancers/>); Workplace Journal, «Malt reaches
million freelancers as business demand for tech and AI skills rises», 2026
(<https://workplacejournal.co.uk/2026/06/malt-reaches-million-freelancers-as-business-demand-for-tech-and-ai-skills-rises/>).
Los detalles de la capa de IA de Recruiter y la comparativa de plataformas de cursos provienen de
análisis de terceros de carácter comercial, no de fuentes primarias, y se citan como tales:
herohunt.ai, «LinkedIn Recruiter AI Features: Practical Guide 2026»; aprende.studio, «Mejores
Plataformas de Cursos Online en 2026».

**En la búsqueda realizada (noviembre de 2026) no se ha identificado un competidor directo**: ningún
marketplace ni red social específica de formadores tecnológicos, con presencia relevante en España o
en otros mercados de habla hispana, que organice su producto por sector y calcule un encaje por
habilidades. Lo más parecido son bolsas de «formador freelance» dentro de portales generalistas, que
son listados de ofertas y no un espacio propio del gremio. Conviene repetir la búsqueda de forma
periódica: ese hueco es lo que justifica LinkEdu y también lo que otro actor podría ocupar antes.

**Sobre el precio de las alternativas, este documento no da ninguna cifra**, porque ninguna se ha
verificado con fuente primaria. Lo que sí se puede describir es **de qué tipo de producto se trata
en cada caso**, que es lo que de verdad hace difícil la comparación:

- **LinkedIn Recruiter** es una licencia de herramienta de contratación, contratada por puesto de
  trabajo del equipo que recluta y pensada para un volumen de contratación continuado. Se paga por
  la capacidad de buscar y contactar, no por un resultado.
- **Las plataformas de freelance** (Malt, Upwork) no cobran una cuota por usar el catálogo: cobran
  una **comisión sobre cada encargo**. El coste crece con el trabajo contratado y aparece solo
  cuando hay transacción.
- **Los marketplaces de cursos** (Udemy, Coursera, Domestika) tampoco cobran a quien busca: se
  quedan una **parte de la venta del curso** al estudiante final, que es un cliente distinto del de
  LinkEdu.
- **LinkEdu** es una cuota plana y baja por cuenta y mes, sin comisión por colaboración y sin cobrar
  por la capacidad de buscar, que es gratuita.

Las tres primeras monetizan la transacción o la capacidad de reclutar en volumen; LinkEdu monetiza
dos límites de una cuenta. Comparar las cifras sin esa diferencia de modelo llevaría a conclusiones
falsas en las dos direcciones.

---

## 5. Captación de usuarios

Este apartado responde a una de las **preguntas abiertas** del producto: «¿Cómo se consiguen las
primeras empresas y profesionales reales?». No hay todavía una respuesta validada. Lo que sigue es
una **hipótesis de trabajo** que convendría poner a prueba con usuarios reales, no un plan cerrado.

### 5.1 El problema de arrancar en dos lados

Sin formadores, una empresa no tiene a quién buscar. Sin empresas ni búsquedas abiertas, un formador
no tiene motivo para quedarse. Es el riesgo que el documento de producto llama **arranque en frío**,
y es el riesgo principal del modelo: no es un problema de precio, es un problema de inventario.

### 5.2 Por qué conviene empezar por un solo sector

En un producto donde el sector es el eje, la masa crítica no es un número absoluto de usuarios: es
un número suficiente de usuarios **dentro del mismo sector**. Cien formadores repartidos entre los
cuatro sectores dan un feed más vacío, sector por sector, que cuarenta concentrados en uno solo.

Concentrar el arranque en un único sector —Ciberseguridad es el que tiene datos oficiales de demanda
de talento más claros— es coherente con cómo está construido el producto. Es una hipótesis razonada,
no un dato validado.

Posible punto de apoyo: comunidades que ya existen en el sector elegido —grupos de Telegram o
Discord, asociaciones profesionales, egresados de bootcamps— como primer canal de invitación directa
a formadores y academias conocidas, en lugar de una campaña de adquisición genérica.

### 5.3 Qué se mediría para saber si funciona

Conviene fijar las señales de antemano, no decidirlas a posteriori:

- **A favor:** búsquedas publicadas que reciben postulaciones **con encaje alto**, no solo
  postulaciones; formadores que vuelven a entrar sin que se les reclame; empresas que publican una
  segunda búsqueda sin que nadie se lo pida.
- **En contra:** búsquedas que no reciben ninguna postulación en un plazo razonable; formadores que
  se registran y no completan el perfil, porque sin habilidades no hay encaje que calcular; empresas
  que verifican su cuenta y no vuelven a entrar.

### 5.4 Qué papel juegan los precios en la captación

Ninguno, al principio, y es deliberado: el plan gratuito no caduca, no recorta el feed ni la
búsqueda y no limita cuántas búsquedas se publican. La captación no depende de una oferta de
lanzamiento ni de un descuento, porque no hay nada que descontar. La primera señal de precio llegará
de hablar con las primeras empresas, no del producto.

---

## 6. Funciones premium futuras

### 6.1 La tercera y última: exportar a CSV las postulaciones

- **Decidida** el 19 de noviembre de 2026 como la tercera y última función premium de empresa: «las
  tres y no más».
- **Sin construir todavía.** No hay código de exportación en el proyecto.
- Por eso está **fuera de la tabla de precios** de la página de bienvenida, que hoy enseña dos
  diferencias en lugar de tres. La regla aplicada es dura: lo que no funciona, no se anuncia.
- Cuando exista son dos ediciones de texto: añadir la fila al bloque de empresa y cambiar «dos
  cosas» por «tres cosas» en el aviso previo.
- Es la primera tarea de la lista de lo que queda por hacer.

**Por qué importa para el modelo:** es la única de las tres funciones premium que vale **desde la
primera postulación**. Las otras dos valen más cuanto más poblada esté la red, así que son las más
débiles justo al arrancar, que es cuando habría que empezar a cobrar.

### 6.2 Qué se descartó a propósito

Las tres se rechazaron el mismo día y por la misma razón: **rompen lo que hace creíble el encaje o
la verificación, que es lo único que distingue a LinkEdu**.

| Descartado | Por qué |
|---|---|
| **Vender el distintivo de verificación** | El distintivo dice «esta empresa usa un correo de su propio dominio y ese dominio coincide con su web». Si se compra, pasa a decir «esta empresa ha pagado». Además es la llave de a quién puedes escribir: venderla convertiría el permiso de contacto en un producto |
| **Pagar por aparecer antes en la búsqueda** | El orden de la búsqueda es «primero quien más encaja». Si el dinero adelanta puestos, el porcentaje se vuelve decorativo y nadie puede volver a confiar en el orden. Se estaría vendiendo exactamente el producto |
| **Cobrar por la navegación privada** | Hoy no existe navegación privada, y está anotada como riesgo de privacidad. Convertir en premium el derecho a no ser registrado sería monetizar un control de datos personales que debe ser gratuito |

Nota de coherencia: las filas de la tabla que dicen que la verificación es gratis y que el número de
búsquedas no depende del plan existen precisamente para desactivar el miedo a que esto sí se cobre.
Si se recorta esa redacción, el miedo vuelve.

---

## 7. Riesgos

### 7.1 Riesgos de lectura, ya identificados y mitigados

| Riesgo | Mitigación que ya existe |
|---|---|
| **Que un formador vea dos columnas y asuma que le tocará pagar.** Es el riesgo más caro, porque los formadores son el lado que hay que llenar primero | Tres señales a la vez: el «solo cuentas de empresa» en la cabecera de la columna premium, los cuatro «Igual: los formadores no pagan» del bloque del formador, y la primera línea de la letra pequeña. **No quitar ninguna de las tres** |
| **«15 conversaciones al mes» leído como «15 mensajes al mes».** Así el producto parece inservible; es el malentendido más probable y el más caro | La palabra «nuevas» en negrita dentro de la propia fila, más el párrafo de letra pequeña que explica qué cuenta |
| **«IVA incluido» percibido como un 21 % más caro**, porque una empresa deduce el IVA y está acostumbrada a precios sin IVA en software para empresas | La decisión de enseñar 15 € está tomada. El riesgo se mitiga pegando la línea de 12,40 € al número grande, no al pie del bloque |
| **Contar filas y pensar que el producto es de las empresas**: seis de las catorce son de empresa | Tres bloques agrupados por público, empezando por lo común. Intercalar las filas lo empeoraría |
| **Leer la fila de visitas de empresa y creer que la lista propia también es premium** | La fila equivalente del bloque del formador lo dice literalmente, y los bloques van separados |
| **Leer «todavía no se puede contratar» como «esto está a medias»** | Es cuestión de tono: una línea de letra pequeña bajo el precio, nunca un recuadro de alerta ámbar. Y se explica por qué se publica antes de poder cobrarlo |
| **Publicar un precio es publicidad.** Anunciar 15 € sin poder contratarlo | Es legítimo si se dice con claridad que todavía no se puede y que es orientativo. Omitirlo entraría en omisión engañosa (artículos 5 y 7 de la Ley 3/1991). El aviso no es un adorno de honestidad: cumple esa función |

### 7.2 Riesgos estructurales del modelo

1. **Toda la monetización en un solo plan y un solo precio.** No hay tramos, ni plan anual, ni
   descuentos: un único punto de 15 €. Si ese precio está mal puesto, no hay forma de descubrirlo
   gradualmente, porque no existe un plan vecino que absorba a quien lo vea caro o barato: el único
   dato que llega es «sí» o «no». Tampoco hay camino de crecimiento por cuenta: una empresa que use
   LinkEdu intensamente paga lo mismo que una que entre una vez al mes.
2. **Las dos diferencias premium son débiles, y una envejece al revés.** Las 100 conversaciones solo
   valen para quien ya se queda corto con 15, es decir, para una empresa muy activa. Y la lista de
   visitas vale más cuanto más poblada esté la red, así que al arrancar es casi un estado vacío
   —exactamente el argumento por el que se descartó cobrársela a los formadores—. En los primeros
   meses, el premium puede ser objetivamente poco atractivo para quien tendría que pagarlo.
   *Mitigación:* construir la exportación a CSV, y no inventar una cuarta función que rompa el
   encaje o la verificación.
3. **Sin pasarela de pago no hay bucle de aprendizaje.** Mientras el plan se asigne a mano, no se
   puede medir conversión, ni cancelación, ni cuántas empresas llegan al límite de conversaciones.
   El modelo existe en el documento y en el código de permisos, pero **no existe como negocio**.
4. **Dependencia de la densidad por sector.** El valor para una empresa no depende del número total
   de usuarios, sino de cuántos formadores hay **en su propio sector**: la propuesta es «el formador
   exacto de tu sector» y con cuatro sectores el inventario se parte en cuatro. Una empresa de Datos
   e IA no se beneficia de que haya muchos formadores de Ciberseguridad. Esto hace que el premium
   sea invendible en un sector poco poblado, y que abrir sectores nuevos **diluya** el arranque en
   vez de acelerarlo. Cuántos formadores por sector hacen falta para que una empresa encuentre a
   alguien con encaje alto es una de las hipótesis del apartado 10.
5. **El premium tiene un sustituto gratuito muy bueno: el propio plan gratuito.** No caduca, no
   recorta el feed ni la búsqueda, no limita las búsquedas publicadas y deja ver las postulaciones
   ordenadas por encaje. Es correcto para la adopción, pero significa que **el gratuito ya resuelve
   el problema principal del cliente**: la razón para pagar queda reducida a volumen e información,
   no a capacidad.
6. **El límite de conversaciones sirve a dos objetivos opuestos.** Es a la vez protección contra el
   contacto masivo y palanca de ingresos: subirlo mejora la experiencia del formador y empeora el
   incentivo a pagar; bajarlo hace lo contrario. Conviene decidir explícitamente que **el límite se
   fija por antispam** y que su efecto comercial es secundario, para no acabar ajustando con
   criterios de facturación una cifra que protege a los usuarios.
7. **Dependencia de muy pocas cuentas.** Con un solo plan de 15 € y un mercado inicial acotado a
   España y cuatro sectores, los ingresos iniciales dependerían de un número muy pequeño de
   empresas, y no hay ninguna estimación de cuántas podrían serlo (apartado 10).

### 7.3 Riesgos de mercado

- **Arranque en frío.** Ya tratado en el apartado 5. Los datos iniciales cubren la demostración
  —16 usuarios, tres formadores por sector, 20 publicaciones y 5 búsquedas—, pero el lanzamiento
  real necesita un plan de crecimiento que todavía es una pregunta abierta.
- **Que LinkedIn reduzca la distancia.** Recruiter ya etiqueta internamente la relevancia de un
  candidato. No es todavía un encaje explicado y visible para las dos partes, pero la distancia
  podría estrecharse si LinkedIn decidiera exponer ese cálculo al propio candidato. Tiene la base de
  perfiles y la capacidad técnica; lo que no tiene es el sector como eje ni el perfil de formador.
- **Estacionalidad de la contratación de formación.** Las vacantes del sector «Educación y
  Formación» muestran repuntes ligados al calendario académico. Si la demanda de formadores
  tecnológicos sigue un patrón parecido, la actividad podría concentrarse en determinados meses, con
  tramos de calma que conviene no confundir con falta de interés en el producto.

---

## 8. Lo que todavía no existe

Sin adornos, porque el resto del documento no se entiende sin esto:

- **No hay forma de pagar en LinkEdu.** No existe pasarela, ni formulario de pago, ni botón «Hazte
  premium» en ninguna pantalla. No se pinta a propósito: no habría nada al otro lado.
- **El plan se asigna a mano en los datos iniciales**: una empresa premium y tres gratuitas. En el
  código, el plan es un campo de la cuenta con valor por defecto «gratuito» que el usuario nunca
  elige. Nadie puede cambiarse de plan desde la aplicación.
- **No hay facturación.** Ni facturas, ni datos fiscales, ni IVA repercutido, ni histórico de cobros,
  ni ciclo de renovación, ni cancelación.
- **Hoy no se cobra nada a nadie**, ni a las empresas ni a los formadores, y lo que se use hoy no se
  factura.
- **La tercera función premium no está construida**, y por eso no aparece en la tabla de precios.
- **Faltan dos condiciones previas a habilitar cualquier cobro:** los términos de uso y la política
  de privacidad. Hoy los cuatro enlaces legales del pie llevan a una página que avisa de que ese
  contenido todavía no existe. La política de privacidad es obligatoria antes del registro
  (artículos 13 y 14 del RGPD), y hay dos tratamientos que exigen explicarse: el propio registro y,
  sobre todo, el registro de quién visita cada perfil.
- **La aplicación corre solo en local.** No está publicada en internet, así que hoy no hay exposición
  comercial ni legal real.

### Costes e ingresos

**No hay ninguna cifra, y este documento no la inventa.** Hoy todo es desarrollo en local, cuyo
coste de infraestructura es cero, no hay cobros y no hay usuarios reales. Con esos tres datos,
cualquier previsión sería ficción.

Lo que sí se puede enunciar son **los conceptos de coste que aparecerán el día que la aplicación
salga a internet**, que hoy valen cero precisamente porque no ha salido:

| Concepto | Por qué aparece |
|---|---|
| Alojamiento de la aplicación | Hoy corre en el ordenador de desarrollo |
| Base de datos gestionada | Hoy es un contenedor en local |
| Dominio | No hay ninguno registrado |
| Envío real de correo | Hoy el enlace de confirmación se imprime en la consola del servidor; la confirmación de cuenta y la verificación por dominio no funcionan fuera del entorno local sin esto |
| Comisión de la pasarela de pago | Aparece solo si se habilita el cobro |
| Almacenamiento de imágenes | Aparece cuando exista la subida de foto de perfil |

Ninguno de los seis tiene todavía proveedor elegido, así que no hay importe que poner al lado.

**Lo único defendible hoy** es la aritmética del precio publicado: 12,40 € de base más el 21 % de
IVA son 15,00 € por cuenta y mes.

---

## 9. Tres decisiones que siguen abiertas

| Decisión | Opciones | Recomendación |
|---|---|---|
| **Cuándo se publica la exportación a CSV** | Construirla antes de habilitar cualquier cobro, o dejarla para después | **Construirla antes de cobrar.** Es la única de las tres funciones premium cuyo valor no depende del tamaño de la red |
| **Plan único o tramos de precio** | Mantener los 15 € como punto único, o abrir una escala | **Mantener el plan único** mientras no haya cobro real. Abrir tramos contradiría el «no es desde nada» ya publicado, y la primera señal de precio vendrá de hablar con empresas |
| **Quién manda en el límite de 15/100 conversaciones** | Fijarlo por protección contra el contacto masivo, o fijarlo por incentivo a pagar | **Por protección, y dejarlo escrito.** Si no, se acabará ajustando con criterios de facturación una cifra que existe para proteger a los formadores |

---

## 10. Hipótesis por validar

Todo lo anterior describe un modelo decidido, no un modelo comprobado. Estas son las seis preguntas
cuya respuesta no se conoce y que ninguna cantidad de trabajo sobre el documento puede resolver:
hace falta hablar con empresas reales, o tener la aplicación publicada y cobrando.

Se enuncian como hipótesis, con cómo se comprobaría cada una, para que nadie las lea como datos.

| # | Hipótesis | Cómo se comprobaría |
|---|---|---|
| 1 | **Una empresa de formación española pagaría 15 € al mes por este premium concreto** —la lista de visitas y 100 conversaciones nuevas en lugar de 15 | Entrevistas con empresas del sector antes de habilitar el cobro, enseñando la tabla de precios real y preguntando por esas dos funciones por separado |
| 2 | **Hay suficientes empresas de formación en España para sostener el modelo** | Un censo propio de academias, bootcamps, centros de formación para empresas y partners de certificación de los cuatro sectores. No existe una fuente oficial que lo aísle, así que habría que construirlo |
| 3 | **Existe un número mínimo de formadores por sector a partir del cual una empresa encuentra encaje alto** | Medirlo en la propia aplicación: cuántas búsquedas publicadas reciben al menos una postulación por encima del umbral de encaje destacado, en función de cuántos formadores hay en ese sector |
| 4 | **La conversión de gratuito a premium es suficiente con un solo plan** | Imposible de medir sin pasarela de pago. Es la razón principal para construirla, por encima de los ingresos que traiga al principio |
| 5 | **Los costes de salir a internet caben dentro de los ingresos de unas pocas cuentas** | Elegir proveedor para cada concepto del apartado 8 y sumar; hasta entonces no hay cifra que comparar con nada |
| 6 | **El límite de 15 conversaciones es el correcto** —ni tan bajo que la empresa gratuita no pueda trabajar, ni tan alto que nadie necesite el premium | Medir cuántas empresas llegan al límite y qué hacen después. Hoy ni el numerador ni el denominador existen |

Hay además una decisión pendiente que no es una hipótesis, porque no se comprueba sino que se toma:
**quién factura** —persona física o sociedad—, con qué datos fiscales y con qué proveedor de cobro.
Es condición previa a habilitar cualquier pago, junto con los términos de uso y la política de
privacidad.

**Qué significa todo esto junto:** el modelo de negocio de LinkEdu está decidido y escrito, y una
parte está incluso implementada —los dos límites del plan y quién ve qué—, pero **no está validado
en ningún punto**. Es lo esperable en una primera versión que todavía no se ha publicado; lo que no
sería aceptable es presentarlo como si lo estuviera.

---

*Las referencias legales citadas en este documento (artículo 60 del RDL 1/2007, artículos 5 y 7 de
la Ley 3/1991, artículos 13 y 14 del RGPD y artículo 22.2 de la Ley 34/2002) se recogen tal como
están analizadas en la documentación del proyecto y no constituyen asesoramiento jurídico.*
