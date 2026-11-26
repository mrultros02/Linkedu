# Memoria del proyecto — LinkEdu

**Autor:** Ángel Rosales Gálvez
**Fecha:** 26-11-2028

---

## Índice

1. Introducción y objetivos
2. Problema y análisis de mercado
3. Público y funcionalidades
4. Diseño
5. Tecnologías y arquitectura
6. Desarrollo y pruebas
7. Resultado y conclusiones
8. Líneas futuras

---

## 1. Introducción y objetivos

### 1.1 Presentación

LinkEdu es una red social profesional dirigida a un ámbito concreto: las **empresas de formación** y
los **formadores y creadores de contenido** de su misma especialidad. No es un mercado laboral
generalista, sino una red acotada en la que cada empresa encuentra perfiles de su sector: una
empresa de ciberseguridad busca instructores y autores de contenido de ciberseguridad.

El proyecto se ha desarrollado hasta obtener una **aplicación real y funcional**, con base de datos,
cuentas de usuario y datos persistentes, que se ejecuta en un entorno local. No es un prototipo ni
una maqueta: todo lo que muestra se guarda en PostgreSQL y todas las funcionalidades descritas en
esta memoria se pueden ejecutar y comprobar.

### 1.2 Objetivos

**Objetivo general.** Construir una red social profesional especializada en la formación tecnológica
que permita a una empresa encontrar al formador adecuado para una necesidad concreta, y a un
formador encontrar las oportunidades de su especialidad.

**Objetivos específicos.**

1. Implementar un sistema de cuentas con dos tipos de usuario —empresa y profesional—, con registro,
   inicio de sesión, confirmación de correo y verificación de empresas.
2. Construir perfiles diferenciados: de formador, con habilidades por nivel, certificaciones, cursos
   y disponibilidad; y de empresa, con descripción, sectores, cursos, alianzas y búsquedas abiertas.
3. Desarrollar un feed social como pantalla principal, con cuatro tipos de publicación mezclados y
   un orden que combine actualidad, relevancia por sector y coincidencia de habilidades.
4. Diseñar un **indicador de encaje** que exprese en porcentaje cuánto cumple un profesional lo que
   pide una empresa, y que explique siempre en qué coincide y qué falta.
5. Construir el recorrido completo: la empresa publica una búsqueda, el profesional la ve con su
   encaje y se postula, y la empresa resuelve las postulaciones ordenadas por encaje.
6. Implementar mensajería interna con permisos explícitos y un límite de conversaciones nuevas al
   mes, para evitar el contacto masivo no deseado.
7. Definir una identidad visual propia, con contraste verificado y accesibilidad como requisito.
8. Validar el resultado con tipos, análisis estático, pruebas unitarias y pruebas de navegador,
   incluida una que recorra el flujo principal de principio a fin.
9. Respetar la minimización y el control de datos personales en perfiles, visitas y mensajería.

### 1.3 Alcance de esta versión

Esta es la **primera versión**, con un alcance delimitado por decisión documentada y no por omisión.
Quedan fuera la publicación en internet, la subida de imágenes, la mensajería en tiempo real, las
notificaciones, el panel de administración, el envío real de correo y la pasarela de pago. Los
planes de suscripción existen en el modelo de datos y condicionan el comportamiento de la
aplicación, pero no hay forma de contratarlos ni se cobra nada.

El criterio que ha regido el alcance es que **lo que se construya tiene que funcionar de verdad**:
cuando el tiempo ha obligado a elegir, se ha recortado siguiendo un orden de prioridad fijado con
antelación, en lugar de dejar funcionalidades a medias.

---

## 2. Problema y análisis de mercado

### 2.1 El problema

**Desde el lado de la empresa.** Una academia, un bootcamp, un centro de formación para empresas o
un partner de certificación que necesita un formador de ciberseguridad, de Kubernetes o de
aprendizaje automático no busca «un candidato»: busca a alguien que ya sepa impartir esa materia
concreta, con esa profundidad, y disponible en la modalidad que la empresa ofrece. Hoy esa búsqueda
se realiza en LinkedIn, en portales de empleo generalistas, por boca a boca y en comunidades de
mensajería donde circulan encargos sin estructura ni posibilidad de comparar perfiles.

**Desde el lado del formador.** El problema es simétrico: su perfil está construido para parecer
contratable como empleado y no para mostrar lo que interesa a una academia —qué cursos ha impartido,
qué materiales ha creado, qué certificaciones tiene—. No existe un espacio donde ese perfil se
compare de forma homogénea con el de otros formadores de su especialidad, ni manera de saber, antes
de postularse, si encaja con lo que pide una empresa concreta.

### 2.2 Por qué fallan los canales generalistas

No es falta de plataformas: las existentes no están construidas para esta relación, y fallan por
tres motivos que se repiten. **La señal está diluida**, porque en una red con cientos de millones de
perfiles de todas las profesiones localizar a «un formador capaz de impartir el itinerario OSCP»
exige afinar una consulta compleja cada vez, sin que la plataforma sepa de antemano que esa
combinación de sector y habilidades es la relevante. **Los perfiles están pensados para un
empleado**, organizados por puestos y fechas, sin lugar natural para cursos impartidos, cursos
creados ni disponibilidad para formar, que es la información con la que decide una academia. Y
**falta una medida de encaje**: ninguna alternativa calcula ni explica la coincidencia entre lo que
pide una empresa y lo que ofrece un perfil, así que la empresa lee perfil por perfil y decide a
estimación, y el profesional no sabe si tiene alguna posibilidad real.

### 2.3 El mercado: España, en español

El mercado inicial decidido es España, en español, con cuatro sectores de lanzamiento:
Ciberseguridad, Cloud y DevOps, Desarrollo de software y Datos e IA.

**Contexto del tejido empresarial.** Según el Directorio Central de Empresas (DIRCE) del Instituto
Nacional de Estadística, a 1 de enero de 2025 había 3.310.824 empresas activas en España, un 1,7 %
más que un año antes, y el grupo agregado «Educación, Sanidad y Servicios sociales» alcanzó 294.392,
con una variación anual del 3,3 % (INE, nota de prensa del 11 de diciembre de 2025,
<https://www.ine.es/dyngs/Prensa/DIRCE2025.htm>).

Ese dato sirve de contexto y no de medida del mercado, porque **no existe una estadística pública
que aísle a las empresas de formación no reglada**: el grupo del DIRCE combina educación con sanidad
y servicios sociales, de modo que dimensionar la demanda exigiría desagregar el directorio por
código CNAE a cuatro dígitos o construir un censo propio. **Tampoco se ha localizado una fuente
oficial que cuente las academias y bootcamps tecnológicos de España ni su reparto por sector**; las
cifras que circulan en publicaciones comerciales no remiten a ninguna fuente comprobable.

**La demanda** la componen cinco tipos de actor, todos contemplados como «empresa de formación»:
academias y escuelas tecnológicas, bootcamps intensivos, centros de formación para empresas,
partners de certificación —que imparten itinerarios oficiales de un fabricante y necesitan
formadores certificados en esa tecnología— y plataformas de cursos, que buscan autores además de
formadores en directo. **La oferta**, formadores autónomos, instructores en plantilla que buscan
otras colaboraciones y creadores de contenido técnico, que no necesariamente imparten en directo:
diseñan cursos, materiales, laboratorios o exámenes para que otros los impartan.

**Por qué estos cuatro sectores.** Coinciden con áreas de demanda de talento documentada
oficialmente, al menos en ciberseguridad: según declaraciones del Instituto Nacional de
Ciberseguridad recogidas por Fundación ONCE, España necesitará cubrir 99.600 vacantes de
profesionales de ciberseguridad en 2025, frente a los 182.000 existentes y una demanda de 74.500
expertos en 2023 (Fundación ONCE, 2025,
<https://www.fundaciononce.es/es/comunicacion/noticias/el-incibe-considera-que-espana-necesita-99600-profesionales-de-ciberseguridad>).

Dos precisiones para no sobreinterpretarlo. La primera: mide la demanda de **profesionales de
ciberseguridad en general**, no de formadores; se recoge como indicio de que el sector necesita
ampliar su capacidad de formación. La segunda: **no se ha localizado un dato equivalente para los
otros tres sectores**, de modo que su elección se apoya en la demanda observable de formación en
esas tecnologías y no en una cifra oficial de déficit. Del lado de la oferta ocurre lo mismo:
**ninguna fuente pública desagrega cuántos formadores tecnológicos hay en activo en España**.

**Estacionalidad.** Como indicador del dinamismo del sector educativo en el empleo —no de la demanda
de formadores tecnológicos en particular—, InfoJobs registró 4.784 vacantes en «Educación y
Formación» en julio de 2026, un 59 % más que en junio y un 12 % más que un año antes, repunte
atribuido en parte al fin de curso y al inicio de los procesos de selección del siguiente (Forbes
España, agosto de 2026,
<https://forbes.es/ultima-hora/995011/infojobs-registra-210-884-vacantes-en-julio-un-11-menos-pese-al-impulso-de-educacion-y-formacion/>).

### 2.4 Competidores y alternativas

| Alternativa | Qué resuelve | Qué no resuelve |
|---|---|---|
| **LinkedIn y LinkedIn Recruiter** | La red profesional de referencia. Recruiter ofrece filtros avanzados y, desde 2026, una capa de inteligencia artificial que etiqueta la relevancia de cada candidato como alta, media o baja | Las habilidades son declaradas o inferidas de la trayectoria, no comparadas contra lo que pide una búsqueda publicada. El perfil se organiza por puestos. Recruiter es una herramienta de pago para contratar empleados en volumen |
| **Portales de empleo generalistas** | Procesos de contratación formales: oferta, candidaturas y criba | La colaboración puntual con un formador externo. Sin taxonomía de habilidades ligada a un cálculo de encaje |
| **Plataformas de freelance** (Malt, Upwork) | Marketplaces de perfiles independientes por habilidad, con curación y gestión del encargo. Malt tiene presencia en España y categoría propia de «Formación» | No toman un sector tecnológico como eje ni calculan encaje. Cobran comisión por encargo, más cerca de la intermediación de proyectos |
| **Marketplaces de cursos** (Udemy, Coursera, Domestika) | Conectan a un creador con estudiantes que compran el curso grabado | El cliente es el estudiante, no la empresa de formación. No hay canal para encargar trabajo a medida |

**En la búsqueda realizada (noviembre de 2026) no se ha identificado un competidor directo**: ningún
marketplace ni red social específica de formadores tecnológicos, con presencia relevante en España o
en mercados de habla hispana, que organice su producto por sector y calcule un encaje por
habilidades. Lo más cercano son bolsas de «formador freelance» dentro de portales generalistas, que
son listados de ofertas y no un espacio propio del gremio. Esa ausencia es el hueco que justifica
LinkEdu y lo que otro actor podría ocupar antes, por lo que conviene repetir la comprobación de
forma periódica.

> Fuentes: página oficial de LinkedIn Recruiter (<https://business.linkedin.com/hire/recruiter>);
> categoría «Formación» de Malt España
> (<https://www.malt.es/s/tags/formacion-59ca869a6e6c295df40aa55e>); categoría «Training &
> Development Professionals» de Upwork
> (<https://www.upwork.com/hire/training-development-freelancers/>); Workplace Journal, «Malt reaches
> million freelancers as business demand for tech and AI skills rises», 2026
> (<https://workplacejournal.co.uk/2026/06/malt-reaches-million-freelancers-as-business-demand-for-tech-and-ai-skills-rises/>).
> Los detalles sobre la capa de inteligencia artificial de Recruiter y la comparativa de plataformas
> de cursos provienen de análisis de terceros de carácter comercial, no de fuentes primarias, y se
> citan como tales: herohunt.ai, «LinkedIn Recruiter AI Features: Practical Guide 2026»;
> aprende.studio, «Mejores Plataformas de Cursos Online en 2026».

### 2.5 Los cuatro diferenciadores

1. **El sector como eje, no como etiqueta entre otras.** Tiene color e icono propios y filtra a la
   vez el feed y la búsqueda. Ninguna alternativa analizada organiza su producto así.
2. **Perfil de formador, no de empleado**, con cursos impartidos y creados, certificaciones y
   disponibilidad. La modalidad no es un dato de la persona, sino del curso o de la búsqueda: la
   misma persona puede formar en modalidades distintas según el encargo.
3. **Verificación de empresas por dominio de correo**, gratuita, automática y reversible.
4. **Indicador de encaje explicado habilidad por habilidad**, visible para las dos partes y usado
   para ordenar. Es la diferencia más clara frente a LinkedIn Recruiter, que etiqueta la relevancia
   internamente sin exponer el cálculo al candidato.

Ninguno de los cuatro depende del plan de pago.

### 2.6 Riesgos de mercado

Cuatro, identificados desde la definición del producto: el **arranque en frío**, porque una red de
dos lados no tiene valor hasta que ambos alcanzan una masa mínima; la **dependencia de la densidad
por sector**, ya que un sector con pocos usuarios se percibe vacío aunque el resto de la plataforma
tenga actividad; la **reducción de la distancia con LinkedIn**, que ya etiqueta internamente la
relevancia y podría exponer ese cálculo al candidato; y la **estacionalidad de la contratación de
formación**, apuntada por el dato de vacantes anterior.

---

## 3. Público y funcionalidades

### 3.1 Los dos públicos

La plataforma tiene dos tipos de usuario con necesidades complementarias, y ninguno es secundario:
sin formadores la empresa no tiene a quién buscar, y sin empresas el formador no tiene dónde
postularse. **La empresa de formación** necesita encontrar quien imparta o diseñe un curso concreto,
con las habilidades que ese curso exige, y poder juzgar si un perfil sirve antes de invertir tiempo
en contactarlo. **El formador o creador de contenido** necesita conocer qué se busca en su
especialidad y entender si su perfil encaja antes de presentarse.

Se contempla además un **modo invitado**, que permite ver el feed, los perfiles públicos y las
búsquedas sin cuenta. Toda acción que requiera identidad se sustituye por una invitación a
registrarse, y el invitado no accede en ningún caso a datos de contacto. Una misma persona puede ser
ambas cosas si dispone de su propia empresa; en ese caso utiliza dos cuentas de tipo distinto.

### 3.2 El sector como eje del producto

Los cuatro sectores del lanzamiento son **Ciberseguridad**, **Cloud y DevOps**, **Desarrollo de
software** y **Datos e IA**. El sector identifica a cada perfil y a cada publicación con color,
icono y nombre, y filtra a la vez el feed y la búsqueda desde un único control. Tanto los sectores
como las habilidades forman una **taxonomía controlada**, sin texto libre, porque son las
habilidades las que alimentan el cálculo del encaje: si cada usuario pudiera escribir la suya, no
habría nada comparable.

### 3.3 Funcionalidades construidas

| Área | Qué permite |
|---|---|
| Cuentas | Registro e inicio de sesión con elección de tipo de cuenta, confirmación de correo por enlace y verificación de empresa por dominio |
| Perfil de formador | Titular, resumen, sector, ubicación, disponibilidad, visibilidad y habilidades con nivel, editables; certificaciones y cursos, visibles |
| Perfil de empresa | Nombre, descripción, web y sectores, editables; distintivo de verificación, cursos, alianzas y búsquedas abiertas, visibles |
| Feed (portada) | Los cuatro tipos de publicación mezclados, con orden mixto, me gusta, comentarios y compositor de texto |
| Búsqueda | Dos pestañas: formadores por sector, texto y habilidades, ordenados por encaje y con filtro de encaje mínimo; y empresas por sector, con filtro de verificadas y su número de búsquedas abiertas |
| Indicador de encaje | Porcentaje de habilidades exigidas que cumple un profesional, con la lista de en qué coincide y qué le falta, visible para las dos partes |
| Búsquedas publicadas | La empresa publica título, texto, modalidad y de una a ocho habilidades de su sector, y puede cerrarla; cada búsqueda tiene su propia pantalla |
| Postulaciones | El profesional se postula y sigue su estado; la empresa las recibe ordenadas por encaje y las acepta o descarta, con posibilidad de deshacer |
| Mensajería | Conversaciones uno a uno con tabla de permisos explícita, límite mensual de conversaciones nuevas y aviso de mensajes sin leer |
| Relaciones | Seguir a empresas, conexión mutua entre profesionales y seguimiento entre empresas; las alianzas se muestran en ambos perfiles |
| Visitas al perfil | Registro de quién visita cada perfil: el número lo ve cualquier cuenta, y la lista, cualquier profesional y las empresas premium |
| Página de bienvenida | Pantalla para quien llega sin cuenta, con explicación por público, diferenciadores, tres capturas reales, precios y pie |
| Planes | Gratuito y premium, asignados en los datos; el premium es exclusivo de empresas y activa la lista de visitas y el límite ampliado de conversaciones |

### 3.4 El flujo principal

Por encima de la lista anterior, el proyecto definió un recorrido que debía funcionar siempre, de
principio a fin, y que es el que justifica la existencia de la plataforma:

1. Una empresa inicia sesión y ve el feed de su sector.
2. Busca un formador por sector y habilidades.
3. Abre su perfil y le escribe.
4. El formador inicia sesión, ve la búsqueda publicada por la empresa y se postula.
5. La empresa recibe la postulación, ordenada por encaje.

Los cinco pasos están implementados y existe una prueba de navegador que recorre el recorrido
completo con cuentas reales de la base de datos.

### 3.5 Reglas de producto que condicionan el comportamiento

Varias decisiones de producto se han implementado como reglas verificadas en el servidor, no como
simples textos de interfaz:

- **La verificación de una empresa se gana y se pierde.** Se obtiene confirmando un correo de un
  dominio propio —no de un proveedor gratuito— que coincida con la web declarada, y se retira en el
  momento en que la empresa edita su web y el dominio deja de coincidir, avisando antes de guardar.
- **El encaje no es una barrera**: informa y ordena, pero no impide postularse ni contactar. Y el
  color nunca señala su falta: una búsqueda se destaca al alcanzar el 50 %, y por debajo la tarjeta
  es normal, nunca roja ni ámbar.
- **Una búsqueda cerrada no se reabre** y no admite nuevas postulaciones, comprobado en el servidor
  y no solo ocultando el botón.
- **El estado de una postulación se comunica siempre**, también cuando es desfavorable: en pantalla
  se emplea «descartada» en lugar de «rechazada».
- **La visibilidad del perfil la decide su titular** —cualquiera, solo empresas verificadas o
  nadie— y se respeta en todas las consultas de listado, con dos excepciones razonadas: una empresa
  ve a quien se ha postulado a su búsqueda, y cualquier usuario ve quién ha visitado su perfil, ya
  que en ambos casos el contacto lo inició la otra persona por voluntad propia.

---

## 4. Diseño

El detalle completo de la identidad visual —paleta con todos sus tonos, escala tipográfica,
jerarquía de títulos, componentes, aplicaciones y usos incorrectos— está en el **manual de marca**
que acompaña a esta memoria. Este apartado recoge las decisiones y su motivo, con los valores
imprescindibles para seguirlo.

### 4.1 Dirección visual y regla del color

La dirección elegida se denominó «claro profesional»: base clara, texto en escala de grises fríos,
un único color de marca discreto —verde esmeralda, no azul— y los cuatro colores de sector como el
único elemento vivo de cada pantalla. Se eligió porque se proyecta mejor en una sala con luz
ambiente y es más fácil de mantener dentro del nivel AA de contraste que una dirección oscura. Los
adjetivos que definen la personalidad son confiable, nítida, experta, cercana —no fría— y ordenada,
y se evitan deliberadamente el azul y la retícula de LinkedIn, el aspecto de panel de administración
y el uso del color para más de una cosa a la vez.

De ahí la regla central: **el color se reserva para el sector**, que es el diferenciador principal
del producto, porque diluirlo habría supuesto perder lo único que identifica de qué trata cada
publicación y cada perfil. En consecuencia, el tipo de publicación y el nivel de una habilidad **no
tienen color propio**: se distinguen con icono, etiqueta de texto y estructura. El verde de marca
significa exactamente cinco cosas y ninguna más —botón primario, verificación, indicador de encaje,
franja y fondo de tarjeta, y distintivo de logro—, que son la misma idea vista desde ángulos
distintos: encajar, cumplir, lograr.

Dentro de una tarjeta, el verde aparece en **dos señales que no dicen lo mismo**: la franja
izquierda indica que la publicación procede de una empresa, y el fondo, que esa búsqueda alcanza el
50 % de encaje con quien la mira. Antes el verde hacía las dos cosas a la vez y no era posible saber
qué afirmaba. El fondo solo se muestra a un profesional con sesión, porque para una empresa o un
visitante no podría significar nada. Y **en ningún caso se emplea rojo o ámbar para señalar la falta
de encaje**: el color marca su presencia, nunca su ausencia, porque un feed teñido de advertencias
no favorece que nadie se postule. El porcentaje y la barra se muestran siempre, de modo que el color
no es nunca la única señal.

### 4.2 Colores y tipografías principales

Toda la paleta se verificó sobre fondo blanco antes de aplicarse. Estos son los valores de
referencia; el resto de tonos, en el manual de marca.

| Uso | Token | Hex | Contraste sobre blanco |
|---|---|---|---|
| Verde de marca | `brand-700` | `#047857` | 5,48:1 ✓ AA |
| Ciberseguridad | `sector-ciberseguridad-700` | `#9D174D` | 7,89:1 ✓ |
| Cloud y DevOps | `sector-cloud-700` | `#0369A1` | 5,93:1 ✓ |
| Desarrollo de software | `sector-desarrollo-700` | `#C2410C` | 5,18:1 ✓ |
| Datos e IA | `sector-datosia-600` | `#7C3AED` | 5,70:1 ✓ |
| Texto principal | `slate-900` | `#0F172A` | > 15:1 |
| Texto secundario | `slate-600` | `#475569` | 7,58:1 ✓ |

Ciberseguridad emplea granate y no rojo puro para no confundirse con el estado de error, y Datos e
IA usa el tono 600 porque es el que alcanza el umbral AA en ese violeta. Los colores de estado son
deliberadamente distintos de los de sector, para que no se confunda la identidad de un sector con
una advertencia.

| Familia | Pesos | Uso |
|---|---|---|
| **Inter** | 400, 500, 600 | Cuerpo, interfaz y formularios |
| **Manrope** | 600, 700 | Títulos, nombre de marca y botones destacados |
| **JetBrains Mono** | 500 | Datos técnicos: habilidades, porcentaje de encaje y certificaciones |

El reparto no es decorativo: la monoespaciada marca precisamente la información que el usuario
compara de un vistazo entre perfiles. La jerarquía de títulos se cerró en una tabla de cinco
niveles, con dos escalones de peso, tras detectar que cada pantalla decidía por su cuenta. El modo
oscuro no se construye en esta versión, para invertir el tiempo en funcionalidad: sus tonos están
calculados, verificados y comentados en el código, de forma que pueda activarse sin rehacer
componentes.

### 4.3 Profundidad, espaciado y decisiones de interfaz

La interfaz se percibía plana porque el fondo de página y las tarjetas eran de un tono casi idéntico
y la sombra por defecto del marco de estilos resultaba imperceptible sobre ese fondo. Se añadieron
una **escala de sombra propia** de tres niveles, con tinte gris azulado y techo por debajo de la
sombra más pesada, que se descartó por verse plana al proyectarse; **cuatro niveles de superficie**
—fondo, tarjeta, hundido y flotante—, con dos reglas no negociables (nunca el color del fondo de
página dentro de una tarjeta, y nunca una tarjeta sin su sombra de nivel); y una **regla de
espaciado de dos niveles**, que sustituye al espaciado uniforme anterior.

Cuatro decisiones propias de interfaz: **la forma del avatar distingue a una persona de una
empresa** —círculo y cuadrado de esquinas redondeadas—, y se eligió la forma porque el color ya está
comprometido con el sector; **la portada se resolvió en dos columnas** con un único punto de corte,
lo que da más espacio a lo que se lee y evita que un proyector de resolución reducida no lo alcance;
**el filtro de sector vive en la barra superior**, en un único control que afecta al feed y a la
búsqueda, mientras las pastillas de color quedan para *elegir* sector en los formularios; y
**ninguna acción que requiera cuenta se desactiva** para el visitante sin sesión, que en su lugar
ve una invitación indicando qué obtiene, de modo que transmite invitación y no restricción.

### 4.4 Accesibilidad

La accesibilidad se trató como requisito y no como revisión final, y se verifica con pruebas de
navegador que miden la caja real y el tamaño de letra calculado, no la declaración de estilos. Ocho
reglas se aplicaron sin excepción: contraste mínimo de 4,5:1 en texto normal y 3:1 en texto grande,
verificado para toda la paleta; el color nunca como único portador de significado; foco de teclado
siempre visible; dieciséis píxeles mínimos en campos de formulario —por debajo, el navegador de iOS
aplica un zoom automático al enfocar— y catorce en el resto de la interfaz; objetivos táctiles de
44 × 44 píxeles; un único encabezado de primer nivel por página; errores de formulario anunciados a
los lectores de pantalla; y respeto de la preferencia de movimiento reducido.

A ello se añade una regla propia: **toda imagen lleva una descripción escrita a mano**, y sin
descripción no se muestra, porque un texto alternativo generado automáticamente no describe nada.
Los retratos la llevan; los logotipos geométricos son decorativos, porque su significado es el
nombre de la empresa y ese nombre figura escrito al lado.

### 4.5 Excepciones aprobadas

La página de bienvenida rompe, de forma deliberada y solo en esa pantalla, cuatro reglas que el
resto de la aplicación mantiene cerradas: cabecera propia sin barra superior ni inferior, porque en
una pantalla de entrada no hay nada que buscar ni ninguna cuenta que mostrar; dos botones primarios
con el mismo peso, porque hay dos públicos y dar más peso a uno habría comunicado que el otro es
secundario; y titular y subtítulo ampliados, al no competir con una barra superior.

El anuncio introduce otras tres excepciones, limitadas a las piezas promocionales: tamaños de texto
muy superiores, porque un vídeo se ve desde mucho más lejos; degradados, que dan volumen a un objeto
simulado y en la interfaz solo decorarían; y el color de sector a pantalla completa, que en una
pieza cuyo tema es el sector constituye el mensaje, mientras que en la interfaz el color identifica
un elemento concreto y cubrirlo todo dejaría de señalar nada.

---

## 5. Tecnologías y arquitectura

### 5.1 Pila tecnológica

Las versiones no se eligieron por ser las más recientes, sino por compatibilidad comprobada entre
piezas. Se fijan **versiones exactas** y se versiona el archivo de bloqueo de dependencias, para que
la aplicación se pueda reconstruir idéntica.

| Pieza | Versión | Motivo de la elección |
|---|---|---|
| Next.js y React | 16.4.6 / 19.3.1 | Última estable de Next, con App Router y Server Components por defecto; React es la versión que exige |
| TypeScript | 6.0.3 | **No 7.0.2**: el complemento de análisis estático exige una versión inferior a 6.1, y con la 7 se perdería el análisis con información de tipos, que es la parte que aporta valor |
| Tailwind CSS | 4.3.5 | La versión 4 elimina el archivo de configuración: los tokens viven en CSS |
| Prisma y su adaptador | 7.10.1 | **No 8**: la versión etiquetada como última era una candidata, no estable. El adaptador es obligatorio en Prisma 7 y se elige el escrito en JavaScript puro, sin compilación nativa |
| Better Auth y Zod | 1.7.25 / 4.6.7 | Autenticación con sesiones en base de datos, y validación de toda entrada externa |
| Vitest y Playwright | 5.1.0 / 1.65.1 | Pruebas unitarias y de navegador |

### 5.2 Base de datos y autenticación

**PostgreSQL 18.6 en contenedor**, no instalado con el gestor de paquetes del sistema: el equipo de
desarrollo usa una distribución de actualización continua, donde una actualización global puede
subir PostgreSQL de versión mayor y dejar el almacén de datos sin arrancar. Con el contenedor la
versión queda fijada y la base de datos se recrea en segundos. Dos detalles: se publica en el
**puerto 5433**, porque el habitual lo ocupa otro proyecto de la misma máquina, y el volumen se
monta una carpeta por encima de la habitual, porque en PostgreSQL 18 la imagen oficial cambió la
ruta del directorio de datos. Las variables de entorno se validan al arrancar, de modo que si falta
alguna la aplicación falla de inmediato en lugar de romperse más adelante con un error opaco.

**Better Auth** se eligió frente a las dos alternativas habituales del ecosistema —una deprecada
desde 2025 y la otra en modo mantenimiento— y aporta lo necesario sin añadidos, incluidas **sesiones
persistidas en base de datos**. Esto último tiene una ventaja directa de protección de datos: la
sesión es una fila que se puede consultar, revocar y eliminar, frente a un token firmado que sigue
siendo válido hasta caducar. Las contraseñas las gestiona la librería y el código de la aplicación
nunca las lee.

**Queda deliberadamente fuera de la librería**, en el código propio del servidor y con pruebas de
acceso denegado: la verificación de empresa por dominio, los permisos de mensajería con su límite
mensual y el acceso a la lista de visitas según el plan. Son reglas de negocio, no de autenticación:
mantenerlas fuera permite probarlas sin levantar una sesión y no depender de un mecanismo de
extensión de terceros para la parte más delicada del producto. Un detalle con consecuencias: **el
esquema de las tablas de autenticación se obtuvo de la versión instalada de la librería**, no de su
documentación ni de su herramienta oficial, que iba varias versiones por detrás y habría generado
tablas desparejadas.

### 5.3 Arquitectura de la aplicación

Un único proyecto de Next.js con separación estricta de capas, sin servicios independientes ni
abstracciones intermedias:

| Capa | Responsabilidad | Archivos |
|---|---|---|
| `src/app/` | Rutas: Server Components que leen datos, *layouts* y guardias de sesión | 31 |
| `src/components/` | Presentación reutilizable, agrupada por área | 48 |
| `src/server/queries/` | Consultas reutilizables, con permisos y visibilidad aplicados | 13 |
| `src/server/actions/` | Escrituras agrupadas por dominio | 8 |
| `src/server/auth/` | Lectura de sesión, modo invitado y comprobaciones de permiso | 3 |
| `src/server/mensajeria/`, `src/server/empresas/` | Reúnen los hechos que necesitan las funciones puras y aplican límite y verificación | 2 |
| `src/schemas/` | Esquemas de validación compartidos entre formulario y servidor | 9 |
| `src/lib/` | Lógica pura, sin dependencia del marco ni de la base de datos | 22 |

Cuatro reglas sostienen esa separación: **los componentes no importan el cliente de base de datos**,
que vive en una única instancia del servidor; **toda entrada externa pasa por un esquema de
validación en el servidor**, aunque el formulario ya la haya validado; **cada escritura comprueba
sesión y permisos antes de actuar**, sin fiarse de los identificadores que lleguen del cliente; y
**Server Components por defecto**, con componentes de cliente solo donde hay estado o eventos.

Las 16 rutas se agrupan en cuatro conjuntos: la portada, única pantalla alcanzable sin sesión; las
once pantallas con sesión; las tres de cuentas; y la página de aviso legal, que es un segmento
aparte precisamente para quedar fuera de la guardia de sesión. **La portada vive fuera del grupo de
la aplicación** porque la redirección del visitante anónimo se decide en un solo sitio, el *layout*
de ese grupo, y esa regla vale para todas las rutas salvo la portada, que para un anónimo no debe
redirigir sino mostrar la bienvenida: sacarla aparte permite que la guardia siga siendo una regla
sin excepciones. El fragmento que ambos grupos comparten —la barra superior y sus dos lecturas— se
extrajo a un componente común, de modo que ninguna pantalla pueda olvidarse de pasarlas.

### 5.4 Modelo de datos

El esquema define **28 tablas** y 10 tipos enumerados, con nombres en español, identificadores
aleatorios nunca expuestos como contador en las direcciones y campos de auditoría en las entidades
que se editan. Las tablas de autenticación son la única excepción: conservan los nombres que la
librería espera.

La cuenta lleva el tipo —profesional o empresa— y el plan, y de ella cuelga uno a uno el perfil
correspondiente; el esquema no puede expresar que solo exista uno de los dos según el tipo de
cuenta, y esa regla la sostiene el código. **Sector y habilidad son tablas normalizadas** con un
código único, estable y legible, que es lo que viaja en las direcciones: no hay texto libre y lo que
no esté en la taxonomía se descarta. Una habilidad puede pertenecer a varios sectores, y la relación
entre perfil y habilidad añade el **nivel**, en una escala fija de cuatro valores, que es lo que
permite comparar. La tabla de publicaciones alimenta el feed y admite los cuatro tipos, con
referencia opcional a un curso, una búsqueda o una certificación; una búsqueda guarda título,
descripción, sector heredado de la empresa, modalidad y estado, con sus habilidades exigidas en una
tabla aparte, y una postulación relaciona búsqueda y perfil con unicidad por pareja y cuatro
estados.

Dos decisiones de modelado merecen constar. La **mensajería** usa tres tablas —conversación,
participantes y mensajes— en lugar de dos columnas de participante: el uso real es uno a uno, pero
así la estructura queda reutilizable para grupos sin migración, y la conversación guarda además si
consume cupo del límite mensual, con el índice exacto que necesita ese recuento. Y **conexión y
alianza usan un campo con el par de identificadores ordenado**, con restricción de unicidad, para
que no puedan existir dos relaciones entre las mismas dos partes con independencia de quién la
iniciara. El registro de visitas guarda quién visitó qué perfil y cuándo: es un dato personal y solo
se consulta para mostrárselo al titular.

**Un detalle del modelo que condiciona el código: el feed solo lee la tabla de publicaciones.** Una
búsqueda publicada necesita por tanto dos filas, y las dos se crean en una **transacción**: sin la
segunda, la búsqueda existiría y sería alcanzable por su dirección, pero no aparecería en la portada
de nadie, que es precisamente para lo que se publica.

El historial consta de **cinco migraciones**: los sectores, las tablas de autenticación, el resto
del modelo de dominio —la grande, con 132 sentencias—, el texto alternativo de imagen y la
eliminación de la modalidad del perfil profesional, que pasó a vivir en los cursos y las búsquedas.

### 5.5 Decisiones de diseño técnico

**El cálculo del encaje es una función pura y no se guarda.** Se calcula al consultar, porque un
porcentaje almacenado quedaría obsoleto en cuanto el profesional añadiera una habilidad o la empresa
cambiara lo que pide. Y es una **única** función porque el feed, la búsqueda, las sugerencias, las
postulaciones y la vista de perfil la importan todos: así, el «encajas al 80 %» que ve un formador y
el «encaja al 80 %» que ve la empresa no pueden contradecirse, porque son el mismo cálculo. El
criterio de orden y el umbral de destacado viven en el mismo sitio, para que una pantalla no acabe
destacando lo que otra no. Al ser pura, además, se prueba entera sin base de datos.

**La fórmula de orden del feed** mezcla tres factores, deliberadamente simple para poder explicarse:

```
puntuación = 0,45 × recencia + 0,35 × relevancia + 0,20 × habilidades
```

La recencia es `1 / (1 + díasDeAntigüedad / 3)`, de modo que una publicación de hoy vale 1,0; a los
tres días, 0,5; a los diez, 0,23. La relevancia combina el mismo sector y el autor relacionado
—conexión aceptada, empresa seguida o aliada—, con techo en 1. Las habilidades son la proporción de
las exigidas que el usuario tiene, con **el mismo cálculo que el indicador de encaje**. Los tres
pesos están aislados en un único archivo, separados de la lógica que los aplica, para poder ajustar
el orden probando con los datos iniciales sin tocar ninguna función. La puntuación devuelve además
una lista de **motivos** en lenguaje llano —«es de tu sector», «sigues a quien la publica»—, porque
el feed tiene que poder explicar por qué muestra algo.

**Los permisos de mensajería se deciden sobre hechos ya consultados.** Es la parte más delicada del
producto, porque un fallo permitiría contacto no deseado, así que la decisión se separó de la
consulta: una **función pura** recibe quién escribe, el tipo de cuenta del destinatario y los hechos
—conexión, seguimiento, postulación, alianza— y devuelve un resultado tipado, permitido con su
indicación de si consume cupo o denegado con el motivo ya redactado para mostrarlo a la persona.
Otra pieza, con acceso a datos, reúne esos hechos y aplica el límite mensual. **El límite se decide
al crear la conversación y no se recalcula**, porque la alternativa haría que el cupo de un mes ya
cerrado cambiara retroactivamente al aceptarse una conexión más tarde; se cuenta por mes natural y
se comprueba antes de pintar el botón, no solo al pulsarlo, de modo que el perfil de un desconocido
explica el límite en lugar de ofrecer un botón que iba a fallar.

**La validación está en el servidor, no solo en el formulario.** La pantalla oculta, pero no
autoriza: un formulario se puede reenviar desde una pestaña abierta antes, o construir a mano, así
que toda regla se comprueba de nuevo. Cuatro ejemplos reales: una **búsqueda cerrada no admite
postulaciones**, y hay una prueba que la envía desde una pestaña abierta antes del cierre para
comprobar que el servidor la rechaza; una **búsqueda o conversación ajenas responden 404 y no 403**,
porque la consulta filtra por propietario o participante y desde fuera no se distinguen de algo que
no existe; **quién puede resolver una postulación se comprueba en la consulta**, de modo que el
identificador del formulario es criterio de búsqueda y nunca autorización; y **las habilidades de
una búsqueda nueva se validan contra la taxonomía y contra el sector**, porque un encaje calculado
sobre una lista a medias sería un porcentaje falso. Por lo mismo, un valor inventado en la dirección
se ignora en silencio: una habilidad inexistente en el denominador hundiría el porcentaje de todos.

Tres decisiones menores. **Los filtros de búsqueda viven en la dirección**, con un formulario GET
convencional, así que funciona sin JavaScript y el enlace se puede compartir. **La visibilidad del
perfil se filtra en la consulta y no al pintar**, con la regla en un único lugar: si cada pantalla
llevara su copia, una acabaría mostrando lo que la otra oculta. Y **la caché de componentes del
marco está desactivada**, porque obliga a marcar cada lectura y aquí casi todo es dinámico y por
usuario; la contrapartida es que una página pública con datos debe declararse dinámica.

---

## 6. Desarrollo y pruebas

### 6.1 Método de trabajo

El desarrollo se organizó **por funcionalidades completas**: para cada una se construyó el esquema
de datos, la lógica de servidor y la pantalla antes de pasar a la siguiente. El criterio es el del
propio proyecto: lo que se construye tiene que funcionar de verdad, y si falta tiempo se recorta una
funcionalidad entera según un orden decidido de antemano.

La regla operativa es que **antes de cada commit pasan las cuatro comprobaciones**: tipos, análisis
estático, pruebas unitarias y pruebas de navegador. La inclusión de las últimas no es teórica:
romper una prueba de navegador sin darse cuenta ocurrió dos veces antes de adoptar la regla, porque
son las únicas que detectan que una pantalla ha dejado de funcionar aunque todo lo demás siga en
verde.

El orden de construcción no fue libre: **la vista de perfil tenía que estar antes que la
mensajería**, porque el flujo principal pasa por abrir el perfil de un formador para escribirle, y
construir la mensajería primero habría dejado una funcionalidad sin punto de entrada desde el
recorrido real. Por el mismo criterio, mientras no existió, el perfil y los resultados de búsqueda
no mostraban botón de escribir: un enlace que devuelve 404 es peor que su ausencia.

### 6.2 Estrategia de pruebas en tres niveles

La verificación se reparte en tres niveles, de modo que cada tipo de error se detecte en el nivel
más barato que pueda detectarlo.

**Nivel 1: 137 pruebas unitarias en 12 archivos.** Viven junto al código que prueban y cubren la
**lógica pura**, donde se ha concentrado a propósito la parte delicada del producto —encaje, orden
del feed, permisos de mensajería, dominios de correo, filtros—, y las **escrituras**, incluido un
archivo dedicado al **acceso denegado sin sesión en las 13 escrituras de la aplicación**.

Cubren casos que **por la interfaz no se pueden provocar**, y por eso son el nivel adecuado: una
empresa no puede ni abrir la búsqueda de otra, así que la única forma de verificar que el servidor
rechazaría esa decisión es llamar directamente a la acción. Lo mismo ocurre con el tope de 8
habilidades, porque el sector con más habilidades de los datos iniciales tiene 7.

**Nivel 2: 110 pruebas de navegador en 19 especificaciones.** Recorren la aplicación real contra la
misma base de datos de desarrollo y con las cuentas de los datos iniciales, **en serie**, porque
comparten estado. Cubren todas las áreas —cuentas, bienvenida, portada, feed, perfiles y su edición,
las dos pestañas de búsqueda, las búsquedas publicadas, las postulaciones, la mensajería con su
límite mensual y las visitas— más un bloque de accesibilidad que mide objetivos táctiles, ausencia
de desbordamiento horizontal y tamaño de letra en los campos. **La del flujo principal** recorre los
cinco pasos del producto con dos cuentas concretas, elegidas porque son la única pareja en la que el
formador no se ha postulado todavía y además encaja de verdad, al 67 %; si se cambian los datos
iniciales, es la primera que hay que revisar.

Tres detalles de técnica resultaron necesarios: las pruebas de maquetación comprueban **posición y
ancho**, no visibilidad, por el motivo del apartado siguiente; los selectores de sector ocultan el
control real para dibujar la pastilla de color, así que las pruebas **pulsan la etiqueta**; y las
que dependen del cupo mensual **cuentan lo que ya hay**, porque los datos iniciales ya gastan una
conversación.

**Nivel 3: tipos y análisis estático.** El proyecto se comprueba completo en modo estricto, con los
tipos derivados del esquema de datos y de la validación en lugar de duplicados a mano. El análisis
estático incluye reglas con información de tipos, y es esa capacidad la que fijó la versión de
TypeScript.

### 6.3 Datos iniciales

La base de datos se rellena con un script **idempotente**, que inserta o actualiza sobre **claves
estables** —el correo de cada cuenta, el código de cada sector y de cada habilidad— en lugar de
insertar sin más: puede ejecutarse tantas veces como se quiera sin duplicar nada, lo que permite
restablecer el estado de referencia antes de una tanda de pruebas.

Contenido, **todo ficticio**: 4 sectores, 26 habilidades, 16 usuarios —4 empresas con logotipo, una
sin verificar y otra premium a propósito, y 12 profesionales, 3 por sector—, 20 publicaciones de los
cuatro tipos, 5 búsquedas, 9 postulaciones, conexiones, seguimientos, alianzas, 4 conversaciones y
10 visitas. Las tecnologías y certificaciones sí son reales, porque la taxonomía tiene que ser
creíble.

Dos medidas de seguridad merecen constar. Los correos y las webs usan el dominio reservado `.test`,
que **no puede existir en internet** conforme a la norma RFC 2606, de modo que ningún correo de
prueba puede acabar enviándose a una persona real. Y **el script se niega a ejecutarse en
producción**, porque estas cuentas comparten una contraseña conocida y varias están marcadas como
verificadas o premium sin haber pasado ninguna comprobación.

### 6.4 Problemas encontrados y cómo se resolvieron

**La trampa de las variantes de Tailwind.** La portada declaraba sus columnas con dos variantes
sobre la misma propiedad, una nombrada y otra con un ancho arbitrario, y el resultado era que la
tercera columna no existía en **ningún** ancho de ventana, ni siquiera a 1900 píxeles. La causa es
que Tailwind 4 genera las variantes nombradas después de las arbitrarias, así que a partir del ancho
en que ambas aplican gana la última declarada y no la más específica: el conflicto se resolvía por
orden del CSS, no por especificidad como sugería la lectura del código. La regla adoptada es una
sola variante por propiedad en un mismo elemento. Lo más valioso es metodológico: **el fallo se
descubrió midiendo con el navegador, no leyendo el CSS**, y la prueba que ya existía no lo detectó
porque solo comprobaba que el texto de la columna *se viera* —y se veía, en el sitio equivocado y
con el ancho equivocado—. Desde entonces las pruebas de maquetación verifican posición y ancho.

**El cliente de base de datos obsoleto.** Tras la migración de autenticación, la librería informaba
de que faltaban cuatro tablas **que sí existían**, porque en Prisma 7 el comando de migración ya no
regenera el cliente: el generado no conocía esos modelos y el error apuntaba a la base de datos en
lugar de al cliente. Se resolvió encadenando la generación a los scripts que modifican el esquema.

**El formulario que se vaciaba al guardar.** La edición de perfil se quedaba en blanco al guardar
correctamente, y perdía lo escrito al fallar la validación, que es justo cuando hay que conservarlo.
La causa: React vacía los campos de un formulario en cuanto termina una escritura de servidor,
también los controlados. Se resolvió con estado de React en cada campo y una clave en el formulario
que cambia con cada resultado, para que se vuelva a montar a partir de ese estado; el ajuste se hace
durante el renderizado y no en un efecto, que es el patrón documentado.

Otros cuatro, resueltos y anotados: **hay que reiniciar el servidor de desarrollo tras una
migración**, porque conserva el cliente anterior en memoria; **los scripts que encadenaban dos
órdenes rompían el paso de argumentos**, que llegaban al comando equivocado; **las capturas de la
bienvenida hay que tomarlas contra la versión compilada**, porque el indicador de desarrollo vive en
un *shadow root* y se colaba en las imágenes; y **el aviso de 16 vulnerabilidades altas del gestor
de paquetes es una sola**, en una dependencia de desarrollo no alcanzable desde datos de un usuario,
cuyo arreglo automático consiste en bajar de versión el entorno de pruebas, por lo que se acepta y
se anota en lugar de aplicarlo.

### 6.5 Privacidad en el desarrollo

El tratamiento de datos personales se resolvió en la consulta y no al pintar. El registro de visitas
no guarda nada de quien entra en modo invitado, porque no hay identidad que guardar, ni de quien
visita su propio perfil, y no duplica visitas recientes del mismo visitante. La lista solo se
consulta para mostrársela al titular, y **si el plan no da derecho a verla la tabla ni se
consulta**: lo que no se lee no se puede filtrar mal al pintar. Los permisos de mensajería y el
límite mensual de conversaciones nuevas existen para evitar el contacto no deseado.

---

## 7. Resultado y conclusiones

### 7.1 Qué se ha obtenido

El resultado es una aplicación web completa y funcional, ejecutable en un entorno local:

| Magnitud | Valor |
|---|---|
| Pantallas con ruta propia | 16 |
| Archivos TypeScript y TSX escritos a mano en `src/` | 142 (más 36 del cliente de base de datos generado) |
| Líneas de código propio, sin contar el cliente generado | 12 569 |
| Tablas en el modelo de datos | 28, en 5 migraciones aplicadas |
| Pruebas unitarias | 137, en 12 archivos |
| Pruebas de navegador | 110 casos ejecutados, en 19 especificaciones |
| Usuarios en los datos iniciales | 16 (4 empresas y 12 profesionales) |
| Taxonomía | 4 sectores y 26 habilidades |
| Contenido inicial | 20 publicaciones, 5 búsquedas, 9 postulaciones, 4 conversaciones y 10 visitas |

Todas las funcionalidades que el documento de producto marcaba como no recortables están construidas
y probadas de extremo a extremo: cuentas, perfiles, el feed con sus cuatro tipos, el modo invitado,
la búsqueda, las búsquedas publicadas con postulación, la mensajería y el flujo principal.

### 7.2 Grado de cumplimiento de los objetivos

Los nueve objetivos específicos se han alcanzado. Dos funcionalidades quedaron pendientes de forma
deliberada, siguiendo el orden de recortes acordado por anticipado:

1. **Exportar a CSV las postulaciones de una búsqueda**, decidida como tercera y última función
   premium de empresa. No se ha construido, y por eso no se nombra en la tabla de precios de la
   página de bienvenida: no se anuncia lo que no existe.
2. **Alianzas editables**, es decir, que una empresa proponga una alianza a otra y esta la acepte o
   la rechace. Las alianzas se muestran en ambos perfiles, pero todas provienen de los datos
   iniciales. El modelo de datos está completo, por lo que falta la pantalla y las acciones, no el
   esquema.

Ninguna de las dos afecta al flujo principal.

### 7.3 Conclusiones

**La especialización es una decisión de arquitectura, no solo de marketing.** Acotar la plataforma a
cuatro sectores y a una taxonomía cerrada es lo que hace posible el indicador de encaje: con
habilidades en texto libre no habría nada comparable y el porcentaje no significaría nada. El
diferenciador del producto y la restricción del modelo de datos son la misma decisión vista desde
dos lados.

**Calcular el encaje en un único lugar evitó una clase entera de defectos.** De haberse duplicado,
una pantalla habría acabado afirmando un porcentaje distinto del de otra para el mismo par de perfil
y búsqueda, y la credibilidad del indicador es precisamente lo que sostiene el producto.

**Las reglas de permiso solo valen si se comprueban en el servidor.** Ocultar un botón no es una
medida de seguridad: cada regla relevante se verifica en la consulta o en la acción, y varias tienen
pruebas de acceso denegado que no pueden provocarse desde la interfaz.

**Decidir el orden de los recortes antes de necesitarlo evitó dejar cosas a medias.** Al fijar por
anticipado y por escrito qué se recortaría primero, las decisiones de alcance se tomaron con
criterio en lugar de por agotamiento del plazo: el resultado tiene menos funcionalidades de las
imaginadas, pero ninguna incompleta.

**Las pruebas de navegador detectaron lo que las unitarias no podían.** Dos defectos relevantes —una
columna que no aparecía en ningún ancho y un servidor que servía código obsoleto— eran invisibles
para las pruebas unitarias y para la lectura del código. De ahí la regla de que una prueba de
maquetación compruebe posición y tamaño, no solo que un texto esté visible.

**La honestidad en la interfaz tiene coste de diseño y merece la pena.** Decir que el premium
todavía no se puede contratar, que el precio es orientativo o que una postulación ha sido descartada
obliga a escribir más y a explicar mejor, y es lo que permite publicar una página de precios sin
prometer nada falso.

### 7.4 Limitaciones conocidas

Forman parte del resultado y se enuncian con precisión:

- **Tope de 200 perfiles por consulta de búsqueda.** Como el encaje no está almacenado, no se puede
  ordenar en la base de datos: se traen hasta 200 perfiles que cumplen los filtros duros y se puntúan
  en memoria. Con el volumen actual no se roza y, si se rozara, la interfaz lo advierte en lugar de
  presentar una lista incompleta como si fuera completa. Crecer exigiría un índice por visibilidad y
  sector y paginación en la base de datos, lo que a su vez obligaría a materializar el encaje.
- **Listas acotadas sin paginación en pantalla**: hasta 100 postulaciones por búsqueda, 100 mensajes
  por conversación, 50 conversaciones, 50 visitas y 30 elementos en cada sub-listado del perfil. Una
  lista que alcance el tope se queda truncada sin opción de ver más.
- **La mensajería no es en tiempo real**: el hilo se refresca cada cinco segundos y se detiene
  mientras la pestaña no está visible. El aviso de mensajes sin leer se corrige igual.
- **No hay subida de imágenes**: el campo existe, pero todas vienen de los datos iniciales y las
  cuentas nuevas muestran sus iniciales. Cinco de los doce profesionales del seed no tienen retrato.
- **No hay envío real de correo**: el mensaje se escribe en la consola del servidor, de donde se lee
  el enlace de confirmación. Cuando haya que enviarlos de verdad, solo cambia ese archivo.
- **No hay notificaciones**: el usuario descubre los cambios al entrar. Y **las capturas de la
  bienvenida envejecen**, porque son imágenes fijas tomadas a mano que hay que repetir si cambian
  los datos iniciales o la interfaz.
- **Las cuentas de prueba deben eliminarse antes de cualquier despliegue.** Comparten una contraseña
  conocida y algunas están marcadas como verificadas o premium sin comprobación alguna.

---

## 8. Líneas futuras

### 8.1 Completar lo decidido y no construido

1. **Exportar a CSV las postulaciones de una búsqueda.** Al construirla, la tabla de precios de la
   bienvenida gana una fila y su aviso pasa de nombrar dos diferencias a nombrar tres.
2. **Alianzas editables**: proponer, aceptar y rechazar alianzas entre empresas. El modelo ya
   contempla los tres estados y quién la propuso, así que en forma es equivalente a resolver una
   postulación.

### 8.2 Condiciones para salir a internet

3. **Publicación**: alojamiento, dominio, base de datos gestionada y variables de producción. Antes,
   eliminar las cuentas de prueba y no ejecutar nunca el script de datos iniciales contra esa base.
4. **Envío real de correo**, imprescindible para que la confirmación de cuenta y la verificación por
   dominio funcionen fuera del entorno local.
5. **Textos legales**: política de privacidad y términos de uso. La política es obligatoria antes del
   registro conforme a los artículos 13 y 14 del RGPD, y dos tratamientos exigen explicación expresa:
   el registro y el de quién visita cada perfil. Las cookies actuales —sesión y modo invitado— son
   técnicamente necesarias y están exentas de consentimiento según el artículo 22.2 de la Ley
   34/2002, por lo que hoy no haría falta un banner; sí al incorporar analítica.
6. **Pasarela de pago y facturación**, condición para que el plan premium deje de ser un dato
   asignado a mano. Requiere decidir quién factura y con qué proveedor de cobro.

### 8.3 Funcionalidad y crecimiento técnico

7. **Subida de imágenes**, con la descripción textual junto a la imagen en la base de datos.
8. **Notificaciones** de lo que hoy el usuario solo descubre al entrar, y **mensajería en tiempo
   real** en sustitución del refresco periódico.
9. **Editar una búsqueda publicada** y, en su caso, reabrir una cerrada, lo que exigiría decidir qué
   ocurre con las decisiones ya tomadas sobre sus postulaciones.
10. **Edición avanzada de perfiles** —certificaciones, cursos y alianzas, hoy visibles pero no
    editables— y **seguimiento entre empresas** desde la interfaz, cuya tabla ya existe.
11. **Modo de navegación privada**, como contrapeso al registro de visitas.
12. **Paginación en base de datos y persistencia o indexación del encaje**, para superar el tope de
    200 perfiles por consulta.
13. **Internacionalización**, preparando el código para varios idiomas; **modo oscuro**, cuyos tonos
    están verificados y comentados, con una nueva comprobación de contraste antes de activarlo; y
    **ampliar la taxonomía**, con el cuidado de que el sector decide quién ve una búsqueda y alguna
    habilidad pertenece a dos sectores.
