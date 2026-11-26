# Memoria del proyecto — LinkEdu

**Autor:** [AUTOR]
**Fecha:** [FECHA]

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

LinkEdu es una red social profesional dirigida a un ámbito concreto: las **empresas de
formación** y los **formadores y creadores de contenido** de su misma especialidad. No se plantea
como un mercado laboral generalista, sino como una red acotada en la que cada empresa de formación
encuentra perfiles de su sector. Una empresa dedicada a la ciberseguridad busca instructores y
autores de contenido de ciberseguridad; no de cualquier otra disciplina.

El proyecto se ha desarrollado hasta obtener una **aplicación real y funcional**, con base de
datos, cuentas de usuario y datos persistentes, que se ejecuta en un entorno local. No se trata de
un prototipo navegable ni de una maqueta: todo lo que la aplicación muestra se guarda en
PostgreSQL y todas las funcionalidades descritas en esta memoria se pueden ejecutar y comprobar.

### 1.2 Objetivos

**Objetivo general.** Construir una red social profesional especializada en el ámbito de la
formación tecnológica, que permita a una empresa de formación encontrar al formador adecuado para
una necesidad concreta y a un formador encontrar las oportunidades de su especialidad.

**Objetivos específicos.**

1. Implementar un sistema de cuentas con dos tipos de usuario —empresa de formación y profesional—
   con registro, inicio de sesión, confirmación de correo y verificación de empresas.
2. Modelar y construir perfiles diferenciados: perfil de formador (habilidades con nivel,
   certificaciones, cursos impartidos y creados, disponibilidad) y perfil de empresa (descripción,
   sectores, cursos, alianzas y búsquedas abiertas).
3. Desarrollar un feed social como pantalla principal, con cuatro tipos de publicación mezclados y
   un orden que combine actualidad, relevancia por sector y coincidencia de habilidades.
4. Diseñar e implementar un **indicador de encaje** que exprese en porcentaje cuánto cumple un
   profesional lo que pide una empresa y que explique siempre en qué coincide y qué falta.
5. Construir el recorrido completo de contratación: la empresa publica una búsqueda, el profesional
   la ve con su encaje y se postula, y la empresa resuelve las postulaciones ordenadas por encaje.
6. Implementar mensajería interna con una tabla de permisos explícita y un límite de conversaciones
   nuevas al mes, para evitar el contacto masivo no deseado.
7. Definir una identidad visual propia, con contraste verificado y accesibilidad como requisito, y
   aplicarla de forma coherente en toda la aplicación.
8. Validar el resultado con verificación de tipos, análisis estático, pruebas unitarias y pruebas
   de navegador, incluida una que recorra el flujo principal de principio a fin.
9. Respetar los principios de minimización y control de datos personales en el tratamiento de
   perfiles, visitas y mensajería.

### 1.3 Alcance de esta versión

La versión descrita en esta memoria es la **primera versión** del producto y tiene un alcance
deliberadamente delimitado. Queda fuera, por decisión documentada y no por omisión: la publicación
en internet (alojamiento y dominio), la subida de imágenes por parte de los usuarios, la mensajería
en tiempo real, las notificaciones, el panel de administración, el envío real de correo electrónico
y la pasarela de pago. Los planes de suscripción existen en el modelo de datos y condicionan el
comportamiento de la aplicación, pero no hay forma de contratarlos ni se cobra nada.

El criterio que ha regido el alcance es que **lo que se construya tiene que funcionar de verdad**.
Cuando el tiempo disponible ha obligado a elegir, se ha recortado siguiendo un orden de prioridad
fijado por escrito con antelación, en lugar de dejar funcionalidades a medias.

---

## 2. Problema y análisis de mercado

### 2.1 El problema

**Desde el lado de la empresa de formación.** Una academia, un bootcamp, un centro de formación para
empresas o un partner de certificación que necesita un formador de ciberseguridad, de Kubernetes o
de aprendizaje automático no busca «un candidato»: busca a alguien que ya sepa impartir esa materia
concreta, con esa profundidad concreta, y que esté disponible en la modalidad que la empresa ofrece.
Hoy esa búsqueda se realiza sobre todo en LinkedIn y LinkedIn Recruiter, en portales de empleo
generalistas, a través del boca a boca del propio sector y en comunidades de mensajería —grupos de
Telegram o Discord— donde circulan encargos puntuales sin estructura ni posibilidad de comparar
perfiles entre sí.

**Desde el lado del formador.** El problema es simétrico. El perfil profesional del que dispone está
construido para parecer contratable como empleado —experiencia laboral, puestos, responsabilidades—
y no para mostrar lo que de verdad interesa a una academia: qué cursos ha impartido, qué materiales
ha creado, qué certificaciones tiene y en qué modalidades puede trabajar. No existe un espacio en el
que ese perfil se compare de forma homogénea con el de otros formadores de su misma especialidad, ni
una manera de saber, antes de escribir o de postularse, si encaja con lo que pide una empresa
concreta.

### 2.2 Por qué fallan los canales generalistas

El problema no es la falta de plataformas, sino que las existentes no están construidas para esta
relación concreta. Fallan por tres motivos que se repiten:

1. **Señal diluida.** En una red con cientos de millones de perfiles de todas las profesiones,
   localizar a «un formador de ciberseguridad capaz de impartir el itinerario OSCP» exige construir
   y afinar una consulta compleja en cada ocasión, sin que la plataforma sepa de antemano que esa
   combinación de sector y habilidades es la relevante.
2. **Perfiles pensados para un empleado, no para un formador.** Un perfil organizado por puestos,
   empresas y fechas no tiene un lugar natural para «cursos impartidos», «cursos creados» o
   «disponibilidad para formar», que es justamente la información que una academia necesita para
   decidir.
3. **Ausencia de una medida de encaje.** Ninguna de las alternativas calcula ni explica el grado de
   coincidencia entre lo que pide una empresa y lo que ofrece un perfil. La empresa debe leer perfil
   por perfil y decidir a estimación; el profesional no sabe, antes de escribir, si tiene alguna
   posibilidad real.

### 2.3 El mercado: España, en español

El mercado inicial decidido es España, en español, con cuatro sectores de lanzamiento:
Ciberseguridad, Cloud y DevOps, Desarrollo de software y Datos e IA.

**Contexto del tejido empresarial.** Según el Directorio Central de Empresas (DIRCE) del Instituto
Nacional de Estadística, a 1 de enero de 2025 había 3.310.824 empresas activas en España, un 1,7 %
más que un año antes. El grupo agregado «Educación, Sanidad y Servicios sociales» —que combina
educación con sanidad y servicios sociales y, por tanto, no es una cifra exclusiva de formación—
alcanzó 294.392 empresas, con una variación anual del 3,3 %.

> Fuente: INE, nota de prensa «Directorio Central de Empresas (DIRCE) a 1 de enero de 2025»,
> publicada el 11 de diciembre de 2025. <https://www.ine.es/dyngs/Prensa/DIRCE2025.htm>

`[PENDIENTE: dato]` — número de empresas españolas dedicadas específicamente a formación no reglada
(CNAE 85.59), sin mezclar con sanidad ni con educación reglada. Posible fuente: DIRCE desagregado
por código CNAE a cuatro dígitos, o la Estadística de centros docentes del Ministerio de Educación.

`[PENDIENTE: dato]` — número de academias y bootcamps tecnológicos activos en España y su reparto
por sector. Las cifras localizadas en fuentes secundarias de carácter comercial no remiten a ninguna
fuente oficial comprobable, por lo que no se recogen. Posible fuente: Fundae, o un recuento manual
de escuelas con presencia pública.

**La demanda.** En los cuatro sectores del lanzamiento, la demanda de formadores proviene de cinco
tipos de actor, todos ellos contemplados como «empresa de formación» en el producto: academias y
escuelas tecnológicas con oferta propia de cursos; bootcamps intensivos, que necesitan formadores
capaces de sostener un ritmo de clase concentrado y de evaluar proyectos; centros de formación para
empresas, con necesidades puntuales y a menudo recurrentes por trimestre o por proyecto; partners de
certificación, que imparten itinerarios oficiales de un fabricante y requieren formadores
certificados en esa tecnología concreta; y plataformas de cursos, que necesitan autores capaces de
producir cursos grabados y no solo formadores en directo.

**La oferta.** Se distingue entre formadores autónomos, que trabajan por encargo con varias
academias a la vez; instructores en plantilla de una academia, que pueden buscar otras
colaboraciones; y creadores de contenido técnico, que no necesariamente imparten clase en directo,
sino que diseñan cursos, materiales, laboratorios o exámenes para que otros los impartan.

**Por qué estos cuatro sectores.** Coinciden con áreas de demanda de talento documentada de forma
oficial, al menos en el caso de la ciberseguridad. Según declaraciones del Instituto Nacional de
Ciberseguridad recogidas por Fundación ONCE, España necesitará cubrir 99.600 vacantes de
profesionales de ciberseguridad en 2025, frente a los 182.000 profesionales existentes y una demanda
de 74.500 expertos en 2023. Debe subrayarse que esta cifra se refiere a la demanda de profesionales
de ciberseguridad en general, no a la de formadores de ciberseguridad; se recoge como contexto de
por qué el sector necesita ampliar su capacidad de formación, no como medida directa del mercado de
formadores.

> Fuente: Fundación ONCE, «El Incibe considera que España necesita 99.600 profesionales de
> ciberseguridad este año», 2025.
> <https://www.fundaciononce.es/es/comunicacion/noticias/el-incibe-considera-que-espana-necesita-99600-profesionales-de-ciberseguridad>

`[PENDIENTE: dato]` — déficit de talento equivalente para Cloud y DevOps, Desarrollo de software y
Datos e IA en España.

`[PENDIENTE: dato]` — número de formadores tecnológicos en activo en España y su reparto por los
cuatro sectores. No se ha localizado una fuente oficial que lo desagregue así.

**Estacionalidad.** Como indicador del dinamismo general del sector educativo en el empleo —no de la
demanda de formadores tecnológicos en particular—, InfoJobs registró 4.784 vacantes en la categoría
«Educación y Formación» en julio de 2026, un 59 % más que en junio y un 12 % más que en julio de
2025, repunte atribuido en parte al fin de curso y al inicio de los procesos de selección del curso
siguiente. El dato no está desagregado por tecnología ni limitado a formadores externos.

> Fuente: Forbes España, «InfoJobs registra 210.884 vacantes en julio, un 11 % menos, pese al
> impulso de educación y formación», agosto de 2026.
> <https://forbes.es/ultima-hora/995011/infojobs-registra-210-884-vacantes-en-julio-un-11-menos-pese-al-impulso-de-educacion-y-formacion/>

### 2.4 Competidores y alternativas

| Alternativa | Qué resuelve | Qué no resuelve |
|---|---|---|
| **LinkedIn y LinkedIn Recruiter** | Es la red profesional de referencia. Recruiter ofrece filtros avanzados y, desde 2026, una capa de inteligencia artificial que traduce una descripción en lenguaje natural a filtros estructurados y etiqueta la relevancia de cada candidato como alta, media o baja | Las habilidades son declaradas o inferidas de la trayectoria laboral, no comparadas contra lo que pide una búsqueda publicada. El perfil se organiza por puestos y empresas. Es una herramienta de pago orientada a la contratación de empleados en volumen, no a la colaboración recurrente entre una academia y los formadores de su especialidad |
| **Portales de empleo generalistas** | Procesos de contratación formales: publicación de oferta, recepción de candidaturas y criba | La relación empresa-empleado con contrato, no la colaboración puntual con un formador externo. No existe una taxonomía de habilidades ligada a un cálculo de encaje |
| **Plataformas de freelance** (Malt, Upwork) | Marketplaces de perfiles independientes por habilidad o etiqueta, con curación y gestión del encargo. Malt dispone de presencia consolidada en España y una categoría propia de «Formación» | Son generalistas por disciplina y no toman un sector tecnológico como eje ni calculan un encaje por habilidades exigidas. Su modelo cobra comisión por encargo, lo que las acerca a la intermediación de proyectos |
| **Marketplaces de cursos** (Udemy, Coursera, Domestika) | Conectan a un creador de contenido con estudiantes que compran el curso ya grabado | El cliente final es el estudiante, no la empresa de formación. No existe canal para que una academia encuentre a un formador y le encargue trabajo a medida |
| **Marketplaces específicos de formadores** | — | No se ha localizado ninguno con presencia relevante en España dedicado a conectar formadores tecnológicos con empresas de formación por sector y con un indicador de encaje |

> Fuentes: página oficial de LinkedIn Recruiter (<https://business.linkedin.com/hire/recruiter>);
> categoría «Formación» de Malt España
> (<https://www.malt.es/s/tags/formacion-59ca869a6e6c295df40aa55e>); categoría «Training &
> Development Professionals» de Upwork
> (<https://www.upwork.com/hire/training-development-freelancers/>); Workplace Journal, «Malt
> reaches million freelancers as business demand for tech and AI skills rises», 2026
> (<https://workplacejournal.co.uk/2026/06/malt-reaches-million-freelancers-as-business-demand-for-tech-and-ai-skills-rises/>).
> Los detalles sobre la capa de inteligencia artificial de Recruiter y la comparativa de
> plataformas de cursos provienen de análisis de terceros de carácter comercial, no de fuentes
> primarias, y se citan como tales: herohunt.ai, «LinkedIn Recruiter AI Features: Practical Guide
> 2026»; aprende.studio, «Mejores Plataformas de Cursos Online en 2026».

`[PENDIENTE: dato]` — existencia y alcance de un competidor directo, de tipo marketplace o red
social específica de formadores tecnológicos, en España o en otros mercados de habla hispana.
Conviene repetir esta comprobación de forma periódica: es el hueco que justifica LinkEdu y también
el que otro actor podría ocupar con mayor rapidez.

### 2.5 Los cuatro diferenciadores

Los diferenciadores de LinkEdu se apoyan en lo que está construido, no en lo previsto:

1. **El sector como eje, no como etiqueta entre otras.** Los cuatro sectores tienen color e icono
   propios y filtran a la vez el feed y la búsqueda desde el mismo control de la barra superior.
   Ninguna de las alternativas analizadas organiza su producto alrededor de un sector tecnológico.
2. **Perfil de formador, no de empleado.** El perfil muestra cursos impartidos y creados,
   certificaciones y disponibilidad. La modalidad —presencial, en línea o bootcamp— no es un dato de
   la persona, sino del curso o de la búsqueda, porque la misma persona puede formar en modalidades
   distintas según el encargo.
3. **Verificación de empresas por dominio de correo.** Gratuita, automática y reversible: se obtiene
   confirmando un correo de un dominio propio que coincida con la web declarada, y se pierde si deja
   de coincidir.
4. **Indicador de encaje explicado habilidad por habilidad.** Cada búsqueda y cada resultado
   muestran un porcentaje y la lista de en qué coincide y qué falta, visible para las dos partes, y
   ordenan por él. Es la diferencia más clara frente a LinkedIn Recruiter, que etiqueta la relevancia
   de forma interna sin exponer el cálculo al propio candidato.

Ninguno de los cuatro depende del plan de pago: los cuatro están en el plan gratuito.

### 2.6 Riesgos de mercado

- **Arranque en frío.** Un feed social necesita actividad y una red de dos lados no tiene valor hasta
  que ambos alcanzan una masa mínima. Está identificado como riesgo desde la definición del producto.
- **Dependencia de la densidad por sector.** Como el sector filtra el feed y la búsqueda, un sector
  con pocos usuarios registrados se percibe vacío aunque el resto de la plataforma tenga actividad.
- **Reducción de la distancia con LinkedIn.** Recruiter ya etiqueta internamente la relevancia de un
  candidato. No es todavía un encaje explicado y visible para las dos partes, pero la distancia
  podría estrecharse si decidiera exponer ese cálculo al candidato.
- **Estacionalidad de la contratación de formación**, apuntada por el dato de vacantes del apartado
  2.3.

---

## 3. Público y funcionalidades

### 3.1 Los dos públicos

La plataforma tiene dos tipos de usuario con necesidades complementarias, y ninguno de los dos es
secundario: sin formadores la empresa no tiene a quién buscar, y sin empresas el formador no tiene
dónde postularse.

**La empresa de formación.** Academias, escuelas tecnológicas, bootcamps y centros de formación
para empresas. Necesita encontrar quien imparta o diseñe un curso concreto, con las habilidades
concretas que ese curso exige, y poder juzgar si un perfil sirve antes de invertir tiempo en
contactarlo.

**El formador o creador de contenido.** Profesionales que imparten cursos, clases y bootcamps
(formadores e instructores) y quienes elaboran cursos, materiales, laboratorios y exámenes
(creadores de contenido). Necesita conocer qué se busca en su especialidad y entender si su perfil
encaja en una oferta determinada antes de presentarse a ella.

Se contempla además un **modo invitado**, que permite recorrer la plataforma sin cuenta: ver el
feed, los perfiles públicos y las búsquedas. Toda acción que requiera identidad —dar me gusta,
comentar, conectar, seguir, escribir o postularse— se sustituye por una invitación a registrarse, y
el invitado no accede en ningún caso a datos de contacto.

Una misma persona puede ser ambas cosas si dispone de su propia empresa; en ese caso utiliza dos
cuentas de tipo distinto.

### 3.2 El sector como eje del producto

Los cuatro sectores del lanzamiento son **Ciberseguridad**, **Cloud y DevOps**, **Desarrollo de
software** y **Datos e IA**. El sector no es una etiqueta decorativa: identifica a cada perfil y a
cada publicación con color, icono y nombre, y filtra a la vez el feed y la búsqueda desde un único
control situado en la barra superior. Tanto los sectores como las habilidades forman una
**taxonomía controlada**, sin texto libre, porque son las habilidades las que alimentan el cálculo
del encaje: si cada usuario pudiera escribir la suya, no habría nada comparable.

### 3.3 Funcionalidades construidas

| Área | Qué permite |
|---|---|
| Cuentas | Registro e inicio de sesión con correo y contraseña, con elección del tipo de cuenta; confirmación de correo mediante enlace; verificación de empresa por dominio |
| Perfil de formador | Titular, resumen, sector, ubicación, disponibilidad, visibilidad del perfil y habilidades con nivel, editables; certificaciones, cursos impartidos y creados, visibles |
| Perfil de empresa | Nombre, descripción, web y sectores, editables; distintivo de verificación, cursos, alianzas y búsquedas abiertas, visibles |
| Feed (portada) | Los cuatro tipos de publicación mezclados —publicaciones libres, logros y certificaciones, novedades de curso y búsquedas abiertas—, con orden mixto, me gusta, comentarios y compositor de texto |
| Búsqueda | Dos pestañas: formadores por sector, texto y habilidades, ordenados por encaje y con filtro de encaje mínimo; y empresas por sector, con filtro de verificadas y el número de búsquedas abiertas de cada una |
| Indicador de encaje | Porcentaje de habilidades exigidas que cumple un profesional, con la lista de en qué coincide y qué le falta, visible tanto para la empresa como para el profesional |
| Búsquedas publicadas | La empresa publica título, texto, modalidad y de una a ocho habilidades de su sector, y puede cerrar la búsqueda; cada búsqueda tiene su propia pantalla |
| Postulaciones | El profesional se postula y sigue el estado de su candidatura; la empresa recibe las postulaciones ordenadas por encaje y las acepta o descarta, con posibilidad de deshacer |
| Mensajería | Conversaciones uno a uno sujetas a una tabla de permisos explícita, con límite de conversaciones nuevas al mes y aviso de mensajes sin leer |
| Relaciones | Seguir a empresas, conexión mutua entre profesionales y seguimiento entre empresas; las alianzas entre empresas se muestran en ambos perfiles |
| Visitas al perfil | Registro de quién visita cada perfil; el número lo ve cualquier cuenta y la lista completa, cualquier profesional y las empresas con plan premium |
| Página de bienvenida | Pantalla propia para quien llega sin cuenta, con explicación por público, diferenciadores, tres capturas de la aplicación real, tabla de precios y pie |
| Planes | Gratuito y premium, asignados en los datos; el premium es exclusivo de las cuentas de empresa y activa la lista de visitas y el límite ampliado de conversaciones |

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
  dominio propio —no de un proveedor gratuito— que coincida con la web declarada. Si la empresa
  edita su web y el dominio deja de coincidir, pierde el distintivo en ese momento, y se le advierte
  antes de guardar.
- **El encaje no es una barrera.** Informa y ordena, pero no impide postularse ni contactar.
- **El color nunca señala la falta de encaje.** Una búsqueda se destaca cuando el encaje de quien la
  mira alcanza el 50 %; por debajo de ese umbral la tarjeta es normal, nunca roja ni ámbar.
- **Una búsqueda cerrada no se reabre** y no admite nuevas postulaciones, comprobado en el servidor
  y no solo ocultando el botón.
- **El estado de una postulación se comunica siempre**, también cuando es desfavorable: en pantalla
  se emplea el término «descartada» en lugar de «rechazada».
- **La visibilidad del perfil la decide su titular** —cualquiera, solo empresas verificadas o
  nadie— y se respeta en todas las consultas de listado, con dos excepciones razonadas: una empresa
  ve a quien se ha postulado a su búsqueda y cualquier usuario ve quién ha visitado su perfil, ya
  que en ambos casos el contacto lo inició la otra persona por voluntad propia.

---

## 4. Diseño

### 4.1 Dirección visual

La dirección elegida se denominó «claro profesional»: base clara, texto en escala de grises fríos,
un único color de marca discreto —verde esmeralda, no azul— y los cuatro colores de sector como el
único elemento vivo de cada pantalla. Se eligió por dos razones prácticas: se proyecta mejor en una
sala con luz ambiente y resulta más fácil de mantener dentro del nivel AA de contraste que una
dirección oscura.

Los adjetivos que definen la personalidad visual son confiable, nítida, experta, cercana —no fría— y
ordenada. Se evitan de forma deliberada el azul y la retícula de LinkedIn, el aspecto de panel de
administración —exceso de bordes grises, tablas densas, sombras pesadas, degradados genéricos— y el
uso del color para más de una cosa a la vez.

### 4.2 La regla central del color

El color se reserva para el **sector**. Es el diferenciador principal del producto, y diluirlo
habría sido perder lo único que identifica de qué trata cada publicación y cada perfil. En
consecuencia, el tipo de publicación y el nivel de una habilidad **no tienen color propio**: se
distinguen mediante icono, etiqueta de texto y estructura.

El verde de marca significa exactamente cinco cosas, y ninguna más: botón primario, distintivo de
verificación, indicador de encaje, franja y fondo de tarjeta, y distintivo de logro. Las cinco son
la misma idea vista desde ángulos distintos —encajar, cumplir, lograr—, de modo que el verde
mantiene un significado único y reconocible.

Dentro de una tarjeta, el verde aparece en **dos señales que no dicen lo mismo**: la franja
izquierda indica que la publicación procede de una cuenta de empresa, y el fondo indica que esa
búsqueda alcanza el 50 % de encaje con quien la mira. La separación se introdujo precisamente porque
antes el verde hacía las dos cosas a la vez y no era posible saber qué estaba afirmando. El fondo
verde solo se muestra a un profesional con sesión: para una empresa o un visitante sin cuenta no
podría significar nada.

**En ningún caso se emplea rojo o ámbar para señalar la falta de encaje.** El color marca la
presencia de encaje, nunca su ausencia: un feed teñido de advertencias no favorece que nadie se
postule. Además, el porcentaje y la barra se muestran siempre, de modo que el color no es nunca la
única señal.

### 4.3 Paleta y contraste

Toda la paleta se ha verificado sobre fondo blanco antes de aplicarse. El verde de marca utiliza
cuatro tonos, de los cuales el principal, `#047857`, alcanza una relación de contraste de 5,48:1.
Los cuatro sectores emplean granate para Ciberseguridad —no rojo puro, para no confundirse con el
estado de error—, cian para Cloud y DevOps, naranja para Desarrollo de software y violeta para Datos
e IA, con relaciones de contraste comprendidas entre 5,18:1 y 7,89:1. Los colores de estado —éxito,
aviso, error e información— son deliberadamente distintos de los de sector, para que nunca se
confunda la identidad de un sector con una advertencia.

El modo oscuro no se construye en esta versión, con el fin de invertir el tiempo disponible en
funcionalidad. Los tonos necesarios están calculados y verificados sobre fondo oscuro y quedan
documentados y comentados en el código, de forma que pueda activarse más adelante sin rehacer
componentes.

### 4.4 Tipografía y jerarquía

Se emplean tres familias con papeles cerrados: Inter para el cuerpo, la interfaz y los formularios;
Manrope, en pesos 600 y 700, para los títulos, el nombre de marca y los botones destacados; y
JetBrains Mono, peso 500, para los datos técnicos —habilidades, porcentaje de encaje y
certificaciones—. El reparto no es decorativo: la familia monoespaciada marca precisamente la
información que el usuario compara de un vistazo entre perfiles.

La jerarquía de títulos se cerró en una tabla de cinco niveles después de detectar que cada pantalla
decidía por su cuenta y existían varios encabezados de segundo nivel sin relación entre sí. La tabla
establece dos escalones de peso —negrita para los títulos que marcan «estás en esta pantalla o en
este bloque» y seminegrita para los que viven dentro de una tarjeta ya identificada— y un tamaño
decreciente en cada nivel.

### 4.5 Profundidad y espaciado

Durante la revisión visual se detectó que la interfaz se percibía plana: el fondo de página y las
tarjetas eran de un tono casi idéntico y la sombra por defecto del marco de estilos resultaba
prácticamente imperceptible sobre ese fondo. Se añadieron tres elementos:

1. Una **escala de sombra propia** de tres niveles, con tinte gris azulado en lugar de negro puro,
   con más presencia que la de la biblioteca pero sin llegar nunca a la sombra más pesada, que se
   descartó por verse plana y anticuada al proyectarse.
2. Un sistema explícito de **cuatro niveles de superficie** —fondo de página, tarjeta, hundido
   dentro de una tarjeta y flotante—, con dos reglas no negociables: nunca se usa el color del fondo
   de página dentro de una tarjeta, y nunca se dibuja una tarjeta sin su sombra de nivel.
3. Una **regla de espaciado de dos niveles**, en sustitución del espaciado uniforme anterior, que no
   permitía distinguir «esto es lo mismo» de «esto es otra cosa».

### 4.6 Decisiones de interfaz propias

- **La forma del avatar distingue a una persona de una empresa**: círculo para la primera, cuadrado
  de esquinas redondeadas para la segunda. Se eligió la forma y no el color porque el color ya está
  comprometido con el sector.
- **La portada se resolvió en dos columnas** y no en tres, con un único punto de corte. El feed ocupa
  todo el ancho útil y el perfil propio y las sugerencias se apilan en una columna lateral. Además de
  dar más espacio a lo que se lee, elimina el riesgo de que un proyector de resolución reducida no
  alcance el punto de corte.
- **El filtro de sector vive en la barra superior**, en un único control que afecta a la vez al feed
  y a la búsqueda. Las pastillas de color quedan reservadas para *elegir* sector en los formularios,
  nunca como filtro, para no tener dos mecanismos distintos de sector en la misma pantalla.
- **Ninguna acción que requiera cuenta se desactiva** para el visitante sin sesión: se sustituye por
  una invitación a registrarse en el mismo lugar de la pantalla, con un texto que indica qué se
  obtiene. Transmite invitación y no restricción.
- **El indicador de encaje nunca se expresa solo con color**: siempre número, barra y lista textual
  de coincidencias y carencias, con un solo matiz de verde y nunca un semáforo de tres colores.

### 4.7 Accesibilidad

La accesibilidad se trató como requisito y no como revisión final. Ocho reglas se aplicaron sin
excepción: contraste mínimo de 4,5:1 en texto normal y 3:1 en texto grande, verificado para toda la
paleta; el color nunca como único portador de significado; foco de teclado siempre visible;
dieciséis píxeles como tamaño mínimo en campos de formulario —por debajo de esa medida, el navegador
de iOS aplica un zoom automático al enfocar— y catorce en cualquier texto de interfaz; objetivos
táctiles de 44 × 44 píxeles como mínimo; un único encabezado de primer nivel por página y jerarquía
sin saltos; errores de formulario anunciados a los lectores de pantalla y no señalados solo con
color; y respeto de la preferencia de movimiento reducido del sistema.

A ello se añade una regla propia del proyecto: **toda imagen lleva una descripción escrita a mano**,
redactada mirándola, y sin descripción la imagen no se muestra. Un texto alternativo generado
automáticamente no describe nada. En consecuencia, los retratos llevan descripción porque aportan
información que el texto adyacente no contiene, mientras que los logotipos geométricos se tratan
como decorativos, puesto que su significado es el nombre de la empresa y ese nombre figura escrito
al lado.

### 4.8 Excepciones aprobadas

La página de bienvenida rompe, de forma deliberada y únicamente en esa pantalla, cuatro reglas que
el resto de la aplicación mantiene cerradas: lleva cabecera propia sin la barra superior ni la
inferior, porque en una pantalla de entrada no hay nada que buscar ni ninguna cuenta que mostrar;
presenta dos botones primarios con el mismo peso visual, porque hay dos públicos y dar más peso a
uno habría comunicado que el otro es secundario; amplía el titular, al no competir con una barra
superior; y amplía el subtítulo, porque allí es la segunda frase del mensaje y no un metadato bajo
un título. Ninguna de las cuatro se extiende a otra pantalla.

El anuncio de 30 segundos introduce una quinta excepción, limitada a ese soporte: cuatro tamaños de
texto muy superiores a los de la aplicación, porque un vídeo se ve desde mucho más lejos que una
pantalla de uso. El resto de la marca se aplica sin alteración.

---

## 5. Tecnologías y arquitectura

### 5.1 Pila tecnológica

La aplicación se ha construido sobre Next.js con App Router, TypeScript y PostgreSQL. Las versiones no se han elegido por ser las más recientes, sino por compatibilidad comprobada entre piezas; cada decisión queda registrada en la documentación técnica del proyecto.

| Pieza | Versión | Motivo de la elección |
|---|---|---|
| `next` | 16.4.6 | Última versión estable de Next.js. Se usa el App Router, con Server Components por defecto. |
| `react` / `react-dom` | 19.3.1 | Es la versión que exige Next 16. |
| `typescript` | 6.0.3 | **No se ha subido a 7.0.2**: `typescript-eslint` declara como compatible `typescript <6.1.0`, de modo que con TypeScript 7 se perdería el análisis del linter con información de tipos, que es justo la parte del linter que aporta valor. |
| `typescript-eslint` | 8.73.0 | Reglas con tipos, a través de `eslint-config-next/typescript`. |
| `eslint` / `eslint-config-next` | 10.15.0 / 16.4.6 | `eslint-config-next` acepta ESLint 9 o superior. |
| `tailwindcss` | 4.3.5 | Tailwind v4 elimina el archivo `tailwind.config.ts`: los tokens de diseño viven en CSS con la directiva `@theme`, dentro de `src/app/globals.css`, junto a `@import "tailwindcss"`. |
| `@tailwindcss/turbopack` | 4.3.5 | Integración de Tailwind como regla de Turbopack, declarada en `next.config.ts`. El proyecto no tiene `postcss.config.mjs`. |
| `prisma` / `@prisma/client` | 7.10.1 | **No se ha subido a 8**: la etiqueta `latest` de npm apuntaba a `8.0.0-rc.34`, una versión candidata, no estable. |
| `@prisma/adapter-pg` / `pg` | 7.10.1 / 8.23.1 | En Prisma 7 el *driver adapter* es obligatorio. Se ha elegido `pg` porque es JavaScript puro y no requiere compilación nativa. |
| `better-auth` | 1.7.25 | Autenticación con correo y contraseña y sesiones en base de datos. |
| `zod` | 4.6.7 | Validación de toda entrada externa y de las variables de entorno. |
| `vitest` / `vite` | 5.1.0 / 8.3.8 | Pruebas unitarias. Vitest 5 exige Vite 6.4 o superior como dependencia de pares. |
| `@playwright/test` | 1.65.1 | Pruebas de extremo a extremo en navegador. |
| `tsx` | 4.23.15 | Ejecución del script de datos iniciales. |
| `dotenv` | 18.0.10 | Carga de `.env.local` para la CLI de Prisma. |
| PostgreSQL | 18.6 (imagen `postgres:18.6-alpine`) | Base de datos relacional, en contenedor. |

Ningún paquete del proyecto requiere compilación nativa.

#### Política de versiones exactas

El archivo `.npmrc` contiene `save-exact=true` y el `package-lock.json` está versionado en el repositorio. La consecuencia es que una instalación nueva reproduce exactamente el mismo árbol de dependencias con el que se desarrolló y se probó. La decisión responde a un problema concreto: varias de las piezas de la pila están en versiones mayores recientes (Next 16, React 19, Tailwind 4, Prisma 7, TypeScript 6) cuyas combinaciones compatibles son estrechas, y un rango de versiones flexible (`^`) habría permitido que una instalación posterior introdujera una versión incompatible sin que ningún cambio en el código lo explicara.

### 5.2 Base de datos: PostgreSQL 18.6 en contenedor

La base de datos de desarrollo se levanta con Docker Compose (`docker-compose.yml`) en lugar de instalarse con el gestor de paquetes del sistema. El motivo es que el equipo de desarrollo usa una distribución de tipo *rolling release*: una actualización global del sistema puede subir PostgreSQL de versión mayor y dejar el *cluster* existente sin arrancar hasta ejecutar `pg_upgrade`. Con el contenedor, la versión del motor queda fijada en el archivo de composición y la base de datos se borra y se recrea en segundos, lo que además facilita volver a un estado conocido antes de una tanda de pruebas.

Dos detalles de configuración merecen constar:

- **Puerto 5433 en el equipo**, mapeado al 5432 del contenedor. El 5432 lo ocupa otro proyecto en la misma máquina.
- **El volumen se monta en `/var/lib/postgresql`, no en `/var/lib/postgresql/data`.** En PostgreSQL 18 la imagen oficial cambió la ruta del directorio de datos; con la ruta de las versiones anteriores el volumen no contiene nada y los datos se pierden al recrear el contenedor.

La configuración de acceso vive en un único archivo de entorno, `.env.local`, que es el que Next.js carga de serie. Como la CLI de Prisma no lo lee por sí misma, `prisma7.config.ts` lo carga explícitamente con `dotenv` antes de exponer la cadena de conexión. El repositorio incluye un `.env.example` con las tres variables necesarias (`DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`) y sin valores reales. Esas tres variables se validan con Zod al arrancar en `src/lib/env.ts`: si falta alguna o tiene un formato incorrecto, la aplicación falla de inmediato con un mensaje que indica qué hacer, en lugar de romperse más adelante con un error opaco.

### 5.3 Autenticación: Better Auth

Se ha elegido Better Auth frente a las dos alternativas habituales del ecosistema de Next.js: **Lucia** está deprecada desde 2025 y **Auth.js / NextAuth v5** se encuentra en modo mantenimiento. Better Auth es el proyecto activo del ecosistema y aporta lo que el producto necesita sin añadidos: adaptador de Prisma, registro e inicio de sesión con correo y contraseña de forma nativa, confirmación de correo y **sesiones persistidas en base de datos**.

La persistencia de sesiones en base de datos tiene una ventaja directa de protección de datos: la sesión es una fila que se puede consultar, revocar y eliminar, frente a un token opaco firmado que sigue siendo válido hasta que caduca. Permite por tanto responder a una petición de supresión y cerrar sesiones de forma efectiva, y mantiene la trazabilidad de los accesos (`ipAddress`, `userAgent`, `expiresAt`) en un sitio inspeccionable.

Las contraseñas las gestiona la propia librería con `scrypt` y se almacenan con *hash* en la tabla `account`; el código de la aplicación nunca las lee ni las manipula.

Todas las peticiones de autenticación las atiende un único *route handler*, `src/app/api/auth/[...all]/route.ts`, que delega en el manejador de Better Auth.

**Lo que queda deliberadamente fuera de la librería** y vive en `src/server/`, con validación Zod y pruebas de acceso denegado propias:

- la **verificación de empresa por dominio de correo**, incluida la lista de proveedores de correo gratuitos excluidos (`src/lib/dominios.ts`, `src/server/empresas/verificacion.ts`);
- los **permisos de mensajería** y el **límite mensual** de 15 o 100 conversaciones nuevas (`src/lib/mensajeria-permisos.ts`, `src/server/mensajeria/contacto.ts`);
- el acceso a **"quién ha visto tu perfil"** según el plan de la cuenta (`src/server/queries/visitas.ts`).

Son reglas de negocio, no de autenticación: mantenerlas fuera de la librería permite probarlas sin levantar una sesión y evita depender de un mecanismo de extensión de terceros para la parte más delicada del producto.

Dos decisiones de implementación relacionadas:

- **El esquema de las tablas de Better Auth se obtuvo de la versión instalada de la librería**, no de su documentación ni de su CLI. La CLI oficial (`@better-auth/cli`) iba por detrás de la librería (1.4.21 frente a 1.7.25) y habría generado tablas desparejadas de lo que la librería espera en tiempo de ejecución. El esquema se extrajo con `getAuthTables()` de `better-auth/db`, pasándole las opciones reales de configuración.
- **Los campos `tipoCuenta` y `plan` son de tipo `String`, no enumerados de Prisma.** Better Auth los gestiona como `additionalFields` de tipo `"string"`, y un enumerado podría romper el adaptador. El conjunto cerrado de valores se garantiza validando con Zod en el servidor (`src/schemas/cuentas.ts`). `plan` se declara además con `input: false`: no lo puede enviar el cliente en el registro.
- **No se exige confirmar el correo para entrar.** Una empresa sin verificar puede usar la plataforma, pero no luce distintivo ni puede escribir a profesionales con los que no tiene relación previa.

### 5.4 Arquitectura de la aplicación

La aplicación es un único proyecto de Next.js con una separación de capas estricta, sin servicios independientes ni capas de abstracción adicionales. El reparto real de responsabilidades es el siguiente:

| Capa | Ruta | Responsabilidad | Archivos |
|---|---|---|---|
| Rutas e interfaz de página | `src/app/` | Server Components que leen datos y los entregan a los componentes; *layouts* y guardias de sesión | 31 |
| Componentes de interfaz | `src/components/` | Presentación reutilizable, agrupada por área (`ui/`, `layout/`, `feed/`, `perfil/`, `buscar/`, `busquedas/`, `mensajes/`, `landing/`) | 48 |
| Lecturas de datos | `src/server/queries/` | Consultas reutilizables a la base de datos, con los permisos y la visibilidad aplicados | 13 |
| Escrituras | `src/server/actions/` | *Server actions* agrupadas por dominio | 8 |
| Sesión y permisos | `src/server/auth/` | Lectura de la sesión, modo invitado y comprobaciones `exigirUsuario` / `exigirProfesional` / `exigirEmpresa` / `exigirPremium` | 3 |
| Reglas de dominio con acceso a datos | `src/server/mensajeria/`, `src/server/empresas/` | Reúnen los hechos que necesitan las funciones puras y aplican el límite mensual y la verificación | 2 |
| Validación | `src/schemas/` | Esquemas Zod compartidos entre formulario y servidor | 9 |
| Lógica pura | `src/lib/` | Funciones sin dependencia del *framework* ni de la base de datos: encaje, orden del feed, permisos de mensajería, filtros, formatos | 22 |

En total, **142 archivos TypeScript escritos a mano** en `src/`, a los que se suman los **36 archivos del cliente de Prisma generado** en `src/generated/prisma/` (178 archivos `.ts`/`.tsx` en total). El volumen del código propio es de unas **12.569 líneas**, sin contar el cliente generado.

Las reglas que sostienen esa separación son cuatro:

1. **Los componentes no importan Prisma.** El acceso a datos ocurre solo dentro de `src/server/`; la instancia única del cliente vive en `src/server/db.ts`, que además la conserva en `globalThis` en desarrollo para que la recarga en caliente no abra una conexión nueva en cada guardado.
2. **Toda entrada externa pasa por un esquema Zod en el servidor**, aunque el formulario ya la haya validado.
3. **Cada *server action* comprueba sesión y permisos antes de leer o escribir**, y nunca se fía de los identificadores ni de los roles que lleguen del cliente.
4. **Server Components por defecto**; `"use client"` solo donde hay estado o eventos.

#### Grupos de rutas

`src/app/` se organiza en cuatro agrupaciones, con 16 rutas con `page.tsx` en total:

- **`(inicio)`** — una sola ruta, `/`. Es la única pantalla alcanzable sin sesión con contenido propio. Su página decide entre dos cosas: si el visitante es anónimo devuelve la pantalla de bienvenida; si tiene sesión o ha entrado en modo invitado, devuelve el feed en dos columnas.
- **`(app)`** — 11 rutas: `/buscar`, `/busquedas`, `/busquedas/nueva`, `/busquedas/[id]`, `/mis-postulaciones`, `/mensajes`, `/mensajes/[id]`, `/perfil/[id]`, `/empresa/[id]`, `/editar-perfil` y `/visitas`.
- **`(auth)`** — 3 rutas: `/entrar`, `/registro` y `/verificar-correo`.
- **`legal`** — 1 ruta, `/legal/pendiente`. Es un segmento real y no un grupo, precisamente para quedar fuera de la guardia de sesión de `(app)`: es la página-aviso a la que apuntan los enlaces del pie de la bienvenida y tiene que poder verse con sesión, en modo invitado y sin nada.

**Por qué la portada vive en `(inicio)` y no en `(app)`.** La redirección del visitante anónimo se decide en un solo sitio: `src/app/(app)/layout.tsx` lee la sesión y, si el visitante es anónimo, redirige a `/entrar`. Esa regla vale para **todas** las rutas de la aplicación salvo una: la portada, que para un anónimo no debe redirigir sino mostrar la pantalla de bienvenida. Mantener la portada dentro de `(app)` habría obligado a introducir una excepción dentro de la guardia común; sacarla a su propio grupo permite que la guardia siga siendo una regla sin excepciones y que la bienvenida tenga además su propia cabecera, sin la barra superior ni la barra inferior de la aplicación.

**El armazón común (`ArmazonApp`).** Como los dos grupos necesitan la misma barra superior, el fragmento compartido se extrajo al componente `src/components/layout/ArmazonApp.tsx`, que usan los dos *layouts*. Resuelve en un único lugar las dos lecturas que la barra superior necesita en todas las pantallas —la identidad del usuario para el avatar y el sector, y el número de conversaciones sin leer— de modo que ninguna pantalla pueda olvidarse de pasarlas. La decisión de redirigir no se trasladó a `ArmazonApp`: queda en cada *layout*, porque es precisamente lo que distingue a los dos grupos.

Como el *layout* de `(inicio)` y la página de la portada leen los dos al visitante en la misma petición, `obtenerUsuario` está envuelta en `cache` de React para que la sesión no se lea dos veces.

### 5.5 Modelo de datos

El esquema (`prisma/schema.prisma`) define **28 tablas** y **10 tipos enumerados**. En la base de datos aparecen 29 tablas en el esquema `public`: esas 28 más `_prisma_migrations`, que es el registro de migraciones de Prisma y no guarda nada del producto.

Las convenciones son uniformes: modelos y campos en español sin tildes, nombres de tabla en plural mediante `@@map`, identificadores `cuid()` —nunca autoincrementales expuestos en URLs— y campos de auditoría (`creadoEn`, `actualizadoEn`) en las entidades que se editan. Las tablas de Better Auth son la única excepción: conservan los nombres de campo en inglés que la librería espera y no se traducen.

**Cuenta y perfiles.** `User` es la cuenta de acceso, con `tipoCuenta` (`PROFESIONAL` o `EMPRESA`) y `plan` (`GRATUITO` o `PREMIUM`). De ella cuelgan, en relación uno a uno, los dos tipos de perfil: `PerfilProfesional` (titular, resumen, ubicación, foto, disponibilidad y visibilidad) y `Empresa` (nombre, descripción, web, logotipo, distintivo de verificación y dominio verificado). El esquema no puede expresar que solo una de las dos exista según el tipo de cuenta; esa regla la sostiene el código.

**Taxonomía controlada.** `Sector` y `Habilidad` son tablas normalizadas con `codigo` único, estable y legible, que es lo que viaja en el código y en las URLs. No hay texto libre en ninguna de las dos: un sector o una habilidad que no exista en la taxonomía se descarta. `HabilidadSector` modela la relación de muchos a muchos entre ambas, porque una habilidad como Linux pertenece a más de un sector. `HabilidadProfesional` asocia un perfil con una habilidad y añade el **nivel** en una escala fija de cuatro valores (`BASICO`, `INTERMEDIO`, `AVANZADO`, `EXPERTO`), que es lo que permite comparar. Los cuatro sectores del lanzamiento son Ciberseguridad, Cloud y DevOps, Desarrollo de software, y Datos e IA.

**Contenido.** `Publicacion` es la tabla del feed y admite los cuatro tipos del producto (`TEXTO_IMAGEN`, `CURSO_NUEVO`, `BUSQUEDA_PUBLICADA`, `LOGRO_CERTIFICACION`), con una referencia opcional a `Curso`, `Busqueda` o `Certificacion` según el tipo. Lleva índices por autor, sector, tipo, fecha de creación y por cada una de esas tres referencias. `MeGusta` y `Comentario` cuelgan de ella, la primera con restricción de unicidad por publicación y usuario. `Curso` pertenece al catálogo de una empresa y `CursoProfesional` lo relaciona con los profesionales que lo imparten o lo crean (campo `roles`, lista de `RolCurso`). `Certificacion` registra las acreditaciones declaradas por un profesional.

**Búsquedas y postulaciones.** `Busqueda` es lo que publica una empresa: título, descripción, sector heredado de la empresa, modalidad opcional y estado (`ABIERTA` o `CERRADA`). Sus habilidades exigidas viven en `BusquedaHabilidad`. `Postulacion` relaciona una búsqueda con un perfil profesional, con unicidad por pareja y con cuatro estados: `ENVIADA`, `VISTA`, `ACEPTADA` y `RECHAZADA`.

**Mensajería.** Está modelada con tres tablas —`Conversacion`, `ParticipanteConversacion` y `Mensaje`— en lugar de con dos columnas de participante. El uso real es uno a uno, pero la tabla de participantes deja la estructura reutilizable para conversaciones de grupo sin migración. `Conversacion` guarda quién la inició, la empresa que la inició si procede, y el campo `cuentaParaLimite`, que registra si esa conversación consume cupo del límite mensual. Lleva un índice `(iniciadaPorEmpresaId, creadoEn)`, que es exactamente el que necesita el recuento del cupo por mes natural, y otro por `ultimoMensajeEn` para ordenar la lista de conversaciones.

**Relaciones.** `Conexion` modela la conexión mutua entre dos profesionales (`PENDIENTE`, `ACEPTADA`, `RECHAZADA`); `SeguimientoEmpresa`, que un profesional siga a una empresa; `SeguimientoEntreEmpresas`, que una empresa siga a otra; y `Alianza`, la alianza entre dos empresas, con sus tres estados y con registro de quién la propuso. `Conexion` y `Alianza` usan un campo `parOrdenado` con restricción de unicidad —la concatenación del identificador menor y el mayor— para que no puedan existir dos relaciones entre las mismas dos partes, con independencia de quién la iniciara.

**Visitas.** `VisitaPerfil` registra quién visitó qué perfil y cuándo, con una referencia opcional a `PerfilProfesional` y otra a `Empresa`, de las que exactamente una está presente. Es un dato personal y se trata como tal: solo se consulta para mostrárselo al titular del perfil visitado.

**Un detalle del modelo que condiciona el código: el feed solo lee la tabla de publicaciones.** Una búsqueda publicada, por tanto, necesita dos filas: la propia `Busqueda` y su fila en `Publicacion` de tipo `BUSQUEDA_PUBLICADA`. Las dos se crean dentro de una **transacción** (`db.$transaction` en `src/server/actions/busquedas.ts`): sin esa segunda fila la búsqueda existiría, sería alcanzable por su dirección, pero no aparecería en la portada de nadie, que es precisamente para lo que se publica.

#### Migraciones

El historial consta de **cinco migraciones**, todas aplicadas:

| Migración | Qué hace |
|---|---|
| `20261117182708_sectores` | Crea la tabla `sectores` con el índice único de `codigo`. |
| `20261117185137_autenticacion` | Crea las cuatro tablas de Better Auth (`user`, `session`, `account`, `verification`), sus índices y las claves ajenas hacia `user`. |
| `20261117185846_modelo_dominio` | Crea el resto del modelo de dominio: los tipos enumerados, las tablas restantes, sus índices y sus claves ajenas. Es la migración grande del proyecto, con 132 sentencias de definición. |
| `20261117215950_texto_alternativo_imagen` | Añade la columna `imagenTextoAlternativo` a `publicaciones`. |
| `20261118120000_quitar_modalidades_del_perfil` | Elimina la columna `modalidades` de `perfiles_profesionales`: la modalidad la decide quien pone el curso o la búsqueda, no quien lo imparte, así que vive en `cursos` y en `busquedas`. |

### 5.6 Decisiones de diseño técnico

#### El cálculo del encaje es una función pura y no se guarda

El indicador de encaje —el porcentaje de habilidades exigidas por una empresa que tiene un profesional— se calcula al consultar y **no se almacena en ninguna tabla**. Vive en `src/lib/encaje.ts` como función pura (`calcularEncaje`), que recibe las habilidades exigidas y las propias y devuelve el porcentaje, la lista de coincidencias y la de faltas.

La razón de no guardarlo es de coherencia: un porcentaje almacenado quedaría obsoleto en cuanto el profesional añadiera una habilidad o la empresa cambiara lo que pide. La razón de que sea una única función pura es la misma, llevada al código: **el feed, la búsqueda, las sugerencias, las postulaciones y la vista de perfil importan todos esa misma función** (`src/server/queries/feed.ts`, `buscar-profesionales.ts`, `sugerencias.ts`, `postulaciones.ts` y `perfil.ts`). Así, el "encajas al 80 %" que ve un formador en su feed y el "encaja al 80 %" que ve la empresa en su lista de postulaciones no pueden contradecirse, porque son literalmente el mismo cálculo. El criterio de orden (`compararPorEncaje`) y el umbral a partir del cual una búsqueda se destaca visualmente (`ENCAJE_DESTACADO = 50`) viven también en ese archivo, por el mismo motivo: si el umbral se repitiera en cada pantalla, una acabaría destacando lo que otra no.

Ser una función pura tiene una segunda consecuencia práctica: se prueba entera sin base de datos.

#### La fórmula de orden del feed

El orden del feed mezcla tres factores, con una fórmula deliberadamente simple y explicable:

```
puntuación = 0,45 × recencia + 0,35 × relevancia + 0,20 × habilidades
```

- `recencia = 1 / (1 + díasDeAntigüedad / 3)`. Una publicación de hoy vale 1,0; a los 3 días, 0,5; a los 10 días, 0,23. Se ha evitado una caída exponencial a propósito: la fórmula tiene que poder explicarse.
- `relevancia = min(1; 0,6 × mismoSector + 0,5 × autorRelacionado)`. "Autor relacionado" significa conexión aceptada, empresa seguida o empresa aliada.
- `habilidades = habilidadesCoincidentes / habilidadesExigidas`, con **el mismo cálculo que el indicador de encaje**.

Los tres pesos, el periodo de media vida y los pesos de las dos señales de relevancia están aislados en un único archivo, `src/lib/feed-pesos.ts`, separados de la lógica que los aplica (`src/lib/feed-score.ts`). El objetivo es poder ajustar el orden probando con los datos iniciales sin tocar ninguna función. Ese mismo archivo fija la ventana de puntuación: 30 días, un máximo de 200 publicaciones puntuadas y 20 por página.

La función `puntuar` devuelve además una lista de **motivos** en lenguaje llano ("es de tu sector", "sigues a quien la publica", "coincide con tus habilidades", "es de hoy"): el feed tiene que poder explicar por qué muestra algo.

#### Los permisos de mensajería, como función pura sobre hechos ya consultados

La regla de quién puede escribir a quién es la parte más delicada del producto, porque un fallo permitiría contacto no deseado. Se ha implementado separando la decisión de la consulta:

- `src/lib/mensajeria-permisos.ts` contiene `puedeIniciarConversacion`, una **función pura** que recibe quién escribe (tipo de cuenta y si está verificada), el tipo de cuenta del destinatario y un objeto con los **hechos ya consultados** (conexión aceptada, seguimiento, postulación, alianza), y devuelve un resultado tipado: o `{ permitido: true, cuentaParaLimite }` o `{ permitido: false, motivo }`. La tabla de permisos del documento de producto queda escrita en un solo lugar del código.
- `src/server/mensajeria/contacto.ts` es quien reúne esos hechos consultando la base de datos y quien aplica después el límite mensual.

El resultado de la función pura incluye el motivo del rechazo redactado para mostrarlo a la persona, de modo que la interfaz no tiene que interpretar un código de error ni redactar su propia versión del porqué.

**El límite mensual se decide al crear la conversación y no se recalcula.** El campo `cuentaParaLimite` de `Conversacion` se fija en el momento de la apertura con el valor que devolvió la comprobación, y nunca se vuelve a calcular. La alternativa —recalcular si una conversación consume cupo cada vez que se cuenta— haría que el cupo de un mes ya cerrado cambiara retroactivamente al aceptarse una conexión o al postularse alguien más tarde. El cupo se cuenta por mes natural (`creadoEn >= inicioDelMes`), con el índice `(iniciadaPorEmpresaId, creadoEn)` que ya tenía el esquema.

El límite se comprueba además **antes de pintar el botón**, no solo al pulsarlo: el perfil de un desconocido muestra "has llegado a tu límite de 15 conversaciones nuevas este mes" en lugar de ofrecer un botón que iba a fallar. La *server action* lo vuelve a comprobar de todos modos.

Finalmente, responder a una conversación existente no pasa por la regla de apertura: basta con ser participante, lo que se comprueba contra `ParticipanteConversacion`.

#### Los filtros de búsqueda viven en la URL, con un formulario GET

La pantalla de búsqueda (`/buscar`) no guarda sus filtros en estado de cliente: viajan en la URL (`?tipo=&sector=&q=&habilidad=…&habilidad=…&encajeMin=&verificadas=&pagina=`) y el panel de filtros es un **formulario GET** convencional. La decisión tiene cuatro consecuencias deseadas: la búsqueda funciona sin JavaScript; el servidor lee todos los filtros de una vez; el enlace resultante se puede compartir y conserva lo que se estaba viendo; y la paginación arrastra los filtros sin lógica adicional.

Las habilidades viajan como **parámetro repetido** con su `codigo` de taxonomía —estable y legible— y no con su identificador interno. Toda la lectura y construcción de URLs está en `src/lib/filtros-busqueda.ts`, es pura y tiene pruebas.

#### La validación está en el servidor, no solo en el formulario

El criterio general es que la pantalla no decide nada: oculta, pero no autoriza. Un formulario se puede reenviar desde una pestaña abierta antes o construir a mano, de modo que toda regla se comprueba de nuevo en el servidor. Ejemplos reales del código:

- **Una búsqueda cerrada no admite postulaciones.** `postularse` consulta el estado de la búsqueda y abandona si no es `ABIERTA`, además de que la pantalla no muestre el botón. Hay una prueba de navegador que envía la postulación desde una pestaña abierta antes del cierre y comprueba que el servidor la rechaza.
- **Una búsqueda ajena responde 404, no 403.** La consulta filtra por `busqueda.empresa.userId`, de modo que la búsqueda de otra empresa es indistinguible de una que no existe. Desde fuera no se revela ni que exista.
- **Una conversación ajena responde 404.** `obtenerConversacion` filtra por participante; un identificador de otra persona no revela que esa conversación exista.
- **Quién puede decidir sobre una postulación se comprueba en la consulta, no en el formulario.** `responderPostulacion` busca la postulación filtrando por `busqueda.empresa.userId` y, si no aparece, no escribe nada. El identificador que llega del formulario se usa solo como criterio de búsqueda, nunca como autorización.
- **Las habilidades de una búsqueda nueva se comprueban contra la taxonomía y contra el sector.** Si alguna de las enviadas no pertenece al sector elegido, no se guarda ninguna: un encaje calculado sobre una lista a medias sería un porcentaje falso. El sector, a su vez, tiene que ser uno de los de la propia empresa.
- **Un valor inventado en la URL se ignora en silencio.** Un `?encajeMin=37` no se acepta porque solo se admiten las opciones del desplegable; un sector o una habilidad inexistentes se descartan antes de calcular. Esto último es importante para el encaje: un `?habilidad=inventada` que entrara en el denominador hundiría el porcentaje de todo el mundo.
- **Solo se edita el propio perfil.** El identificador no llega del formulario: se resuelve a partir del `userId` de la sesión.

#### La visibilidad del perfil se respeta en cada consulta

La visibilidad (`PUBLICO`, `SOLO_EMPRESAS_VERIFICADAS`, `PRIVADO`) no se filtra al pintar, sino en la consulta. `src/server/queries/visibilidad.ts` resuelve en un solo sitio qué visibilidades puede ver quien mira, y lo usan la búsqueda y las sugerencias: si cada pantalla llevara su propia copia de la regla, una acabaría mostrando lo que la otra oculta. Un perfil `PRIVADO` no aparece nunca en un listado, **ni siquiera para su titular**, que llega al suyo por "Mi perfil".

Hay dos excepciones razonadas, y las dos responden al mismo criterio: la visibilidad decide quién te encuentra en un listado, no qué ocurre cuando el contacto lo ha iniciado la propia persona.

- **En las postulaciones no se aplica.** Quien se postula se está presentando a esa empresa por voluntad propia, así que la empresa ve quién es aunque su perfil sea privado para el resto. Lo que no cambia es el acceso a su **perfil completo**, que sigue sujeto a su propia regla.
- **En la lista de visitas tampoco.** Se listan también las visitas de quien tiene el perfil en privado: esa persona entró en el perfil por voluntad propia. Al abrir su perfil desde la lista, su visibilidad vuelve a aplicarse.

Adicionalmente, la consulta de búsqueda no selecciona el correo electrónico: en una lista de resultados no hay datos de contacto que ocultar porque no se piden. Y quien busca no se encuentra a sí mismo entre los resultados.

#### `cacheComponents` está desactivado

La plantilla de Next 16 trae activada la opción `cacheComponents`, que obliga a envolver en `<Suspense>` o a marcar explícitamente como cacheada cada lectura de base de datos. En desarrollo el incumplimiento pasa desapercibido, pero `npm run build` falla.

Se ha desactivado en `next.config.ts` porque en LinkEdu **casi todo el contenido es dinámico y por usuario**: el feed depende del sector y de las habilidades de quien mira, los perfiles de la visibilidad de cada uno, los mensajes de la sesión. Una capa de caché de componentes no aporta nada ahí y solo añade ceremonia en cada consulta. La opción `partialPrefetching` depende de ella y queda por tanto también fuera.

La contrapartida está asumida y documentada: sin `cacheComponents`, Next prerenderiza en la compilación, de modo que los datos de una página pública quedarían congelados. Las pantallas con sesión son dinámicas por sí solas, porque leen la cookie; una página pública con datos necesita declararlo explícitamente, como hace la portada con `export const dynamic = "force-dynamic"`.

En cuanto a Prisma, no fue necesario el apaño que se preveía para hacerlo convivir con Turbopack: con el generador moderno (`prisma-client` con `output = "../src/generated/prisma"`) y `serverExternalPackages: ["@prisma/client", "pg"]` en la configuración de Next, la lectura desde un Server Component funciona en desarrollo y en producción.

### 5.7 Límites conocidos de la arquitectura

La arquitectura es la más simple que cumple el requisito, y eso tiene un precio que conviene enunciar con precisión:

- **Tope de 200 perfiles por búsqueda.** Como el encaje no está guardado, no se puede ordenar en SQL: la consulta trae hasta 200 perfiles que cumplen los filtros duros (visibilidad, sector, texto) y los puntúa y ordena **en memoria**. Es el mismo planteamiento que la ventana del feed. Con los 12 profesionales de los datos iniciales no se roza y, si se rozara, el resultado lo indica con `topeAlcanzado` y la pantalla lo advierte en lugar de presentar una lista incompleta como si fuera completa. **Para crecer de verdad harían falta dos cosas**: un índice `(visibilidad, sectorId)` en `perfiles_profesionales` y paginar en la base de datos, lo que a su vez exigiría materializar el encaje o aceptar un orden distinto. La pestaña de empresas tiene el mismo tope por el mismo motivo: el número de búsquedas abiertas tampoco está guardado.
- **Las habilidades de cada perfil se traen todas, sin acotar.** Es deliberado: el encaje compara contra todas, y acotarlas daría un porcentaje falso.
- **Listas acotadas sin paginación en pantalla.** Se traen hasta 100 postulaciones por búsqueda, 100 mensajes por conversación, 50 conversaciones, 50 visitas y 30 elementos en cada sub-listado del perfil (habilidades, certificaciones, cursos, alianzas). Son topes suficientes para el volumen actual, pero una lista que lo alcance se queda truncada sin "ver más".
- **La mensajería no es en tiempo real.** No hay WebSocket ni sondeo de una API: un componente de cliente mínimo (`ActualizacionAutomatica`) invoca `router.refresh()` cada 5 segundos, y se detiene mientras la pestaña no está visible. El aviso de mensajes sin leer de la barra superior se corrige por el mismo mecanismo, con un retardo máximo de esos 5 segundos o al navegar.
- **No hay subida de imágenes.** El campo existe en la base de datos, pero en esta versión todas las imágenes vienen de los datos iniciales. Los usuarios nuevos ven sus iniciales, teñidas con el color de su sector.
- **No hay envío real de correo.** `src/lib/correo.ts` escribe el mensaje en la consola del servidor; el enlace de confirmación se lee de ahí. Cuando haya que enviar correos de verdad, solo cambia ese archivo.
- **No hay despliegue.** La aplicación corre en local, con la base de datos en contenedor.

---

## 6. Desarrollo y pruebas

### 6.1 Método de trabajo

El desarrollo se ha organizado **por funcionalidades completas**: para cada una se construye el esquema de datos, la lógica de servidor y la pantalla antes de pasar a la siguiente, en lugar de avanzar a la vez en varias capas de varias funcionalidades. El criterio detrás es el del propio proyecto: lo que se construye tiene que funcionar de verdad, y si falta tiempo se recorta una funcionalidad entera según un orden decidido de antemano, no se dejan varias a medias.

Los cambios son pequeños y se comprueban antes de darlos por terminados. La regla operativa es que **antes de cada commit tienen que pasar las cuatro comprobaciones**:

| Comprobación | Comando |
|---|---|
| Tipos | `npx tsc --noEmit` |
| Linter | `npm run lint` |
| Pruebas unitarias | `npm test` |
| Pruebas de navegador | `npm run test:e2e` |

La inclusión de las pruebas de navegador en esa lista no es teórica: romper una prueba de navegador sin darse cuenta ocurrió dos veces antes de adoptar la regla, porque son las únicas que detectan que una pantalla ha dejado de funcionar aunque los tipos y las pruebas unitarias sigan en verde.

El orden de construcción no fue libre. Se fijó una dependencia obligada: **la vista de perfil, aun sin edición, tenía que estar antes que la mensajería**, porque el flujo principal del producto pasa por abrir el perfil de un formador para escribirle. Construir la mensajería primero habría significado tener una funcionalidad sin punto de entrada desde el recorrido real. Por el mismo criterio, mientras la mensajería no existía las fichas de resultado de la búsqueda y la vista de perfil **no mostraban botón "Escribir"**: un enlace que devuelve 404 es peor que su ausencia.

El soporte de la base de datos durante el desarrollo se apoya en los scripts de `package.json`: `db:up` y `db:down` levantan y paran el contenedor, `db:migrate` aplica cambios del esquema, `db:seed` recarga los datos iniciales y `db:reset` vacía y reconstruye la base de datos. Este último está protegido y requiere consentimiento explícito antes de borrar nada.

### 6.2 Estrategia de pruebas en tres niveles

La verificación se reparte en tres niveles con responsabilidades distintas, de modo que cada tipo de error se detecte en el nivel más barato que pueda detectarlo.

#### Nivel 1: pruebas unitarias con Vitest — 137 pruebas en 12 archivos

Las pruebas unitarias viven junto al código que prueban (`src/**/*.test.ts`) y se ejecutan en entorno `node`. Cubren dos cosas: la **lógica pura** —que es donde se ha concentrado a propósito la parte delicada del producto— y las ***server actions***, con pruebas de acceso denegado.

| Archivo | Pruebas | Qué cubre |
|---|---|---|
| `src/lib/filtros-busqueda.test.ts` | 21 | Lectura de los filtros desde los parámetros de la URL, descarte de valores inventados, tope de habilidades y construcción de las URLs de paginación y de pestaña. |
| `src/lib/encaje.test.ts` | 19 | Cálculo del porcentaje, listas de coincidencias y faltas, caso sin habilidades exigidas, umbral de destacado y criterio de orden. |
| `src/lib/feed-score.test.ts` | 14 | Recencia, relevancia, combinación con los tres pesos y motivos devueltos. |
| `src/lib/mensajeria-permisos.test.ts` | 14 | La tabla completa de quién puede escribir a quién, en las cuatro combinaciones de tipos de cuenta, y qué consume cupo del límite mensual. |
| `src/lib/dominios.test.ts` | 13 | Extracción y comparación de dominios de correo y web, y lista de proveedores gratuitos excluidos. |
| `src/server/actions/acceso-denegado.test.ts` | 13 | **Acceso denegado sin sesión** en las 13 escrituras de la aplicación: publicar, dar me gusta, comentar, publicar una búsqueda, cerrarla, postularse, enviar una solicitud de conexión, seguir a una empresa, abrir una conversación, enviar un mensaje, editar el perfil profesional, editar el de empresa y responder a una postulación. |
| `src/server/actions/busquedas.test.ts` | 12 | Publicación y cierre de una búsqueda: datos inválidos no escriben nada; una habilidad ajena al sector se rechaza; si solo cuadran algunas, no se guarda ninguna; un sector que no es de la empresa se rechaza; el sector se hereda si el formulario no lo manda; una habilidad repetida no cuenta dos veces; la búsqueda y su publicación del feed se crean en la misma transacción; nace `ABIERTA`; y el cierre filtra por el dueño. |
| `src/schemas/busquedas.test.ts` | 10 | Validación con Zod del formulario de búsqueda, incluido el mínimo de 1 y el máximo de 8 habilidades. |
| `src/server/actions/visitas.test.ts` | 7 | Registro de visita a perfil profesional y a empresa: no se registra para un invitado, ni cuando el titular visita su propio perfil, y no se duplica si hay una visita reciente del mismo visitante. |
| `src/lib/fecha-relativa.test.ts` | 6 | Formato de fechas relativas. |
| `src/lib/iniciales.test.ts` | 5 | Iniciales a partir del nombre, para los avatares sin imagen. |
| `src/server/actions/postulaciones.test.ts` | 3 | Que `responderPostulacion` filtre por el dueño de la búsqueda y no escriba nada en caso contrario, y que no acepte una decisión inventada. |

Estas pruebas cubren casos que **por la interfaz no se pueden provocar**, y por eso son el nivel adecuado para ellos: una empresa no puede ni abrir la búsqueda de otra, de modo que la única forma de verificar que el servidor rechazaría esa decisión es llamar directamente a la acción. Lo mismo ocurre con el tope de 8 habilidades: el sector con más habilidades de los datos iniciales tiene 7, así que en el navegador no hay dónde marcar la novena.

#### Nivel 2: pruebas de navegador con Playwright — 109 pruebas en 19 especificaciones

Las pruebas de extremo a extremo recorren la aplicación real con un navegador Chromium, contra la misma base de datos de desarrollo y con las cuentas de prueba de los datos iniciales. Por eso se ejecutan **en serie** (`workers: 1`, `fullyParallel: false`): comparten estado y se pisarían. El directorio `tests/` contiene 19 archivos de especificación más un módulo de ayudas compartidas (`tests/ayudas.ts`), 20 archivos en total. Los 19 archivos declaran 106 pruebas, de las que una está parametrizada por cuenta y por ancho de ventana, lo que da **109 casos ejecutados**.

| Área | Archivo | Pruebas | Qué cubre |
|---|---|---|---|
| **Flujo principal** | `flujo-principal.spec.ts` | 1 | El recorrido completo de cinco pasos de extremo a extremo (ver abajo). |
| Cuentas | `cuentas.spec.ts` | 4 | Registro de profesional con creación de su perfil y su sector; registro de empresa con dominio que no coincide con su web, que entra sin distintivo; inicio de sesión con una cuenta de los datos iniciales; y contraseña incorrecta, que no deja entrar y lo dice sin revelar si el correo existe. |
| Bienvenida | `bienvenida.spec.ts` | 6 | Que quien tiene sesión siga yendo al feed; que el modo invitado funcione igual; que ningún enlace esté roto, incluidos los cuatro del pie; que no haya desplazamiento horizontal a 360 px; y que las tres capturas carguen con su descripción. |
| Portada | `portada.spec.ts` | 10 | Posición y ancho de la columna derecha, con dos tipos de cuenta y dos anchos de ventana; orden de los bloques de la columna; enlaces de la tarjeta de perfil; sugerencias de una cuenta de empresa sin acciones de profesional; la invitación a registrarse del invitado; y que el compositor ya no pida URL de imagen. |
| Feed y encaje | `feed-encaje.spec.ts` | 7 | Que la franja verde la lleve todo lo que publica una empresa y nada de lo que publica una persona; que un profesional vea en verde la búsqueda en la que encaja y en blanco la que no; que una empresa y un invitado las vean siempre en blanco; que el porcentaje y la barra se vean siempre, con encaje alto o bajo; y el título de la búsqueda en la tarjeta. |
| Perfiles | `perfil.spec.ts` | 5 | Del feed al perfil; 404 con su mensaje para un identificador inexistente de perfil y de empresa; el invitado que ve el perfil público pero no el correo; y el registro de visitas, que no se produce al visitar el propio perfil y no se duplica. |
| Edición de perfil | `editar-perfil.spec.ts` | 6 | Cambio de titular, ubicación y visibilidad reflejado en el perfil público; un perfil puesto en privado que deja de salir en la búsqueda; un titular vacío que no se guarda y lo dice en el campo; una habilidad añadida que cambia el encaje que ve la empresa; y la retirada del distintivo al cambiar la web a otro dominio. |
| Retratos | `retratos.spec.ts` | 3 | Retrato con su descripción en la búsqueda y en el perfil; en el feed, el retrato descrito y el logotipo decorativo; y las iniciales de quien no tiene retrato. |
| Barra superior | `barra-superior.spec.ts` | 4 | Logotipo cuadrado de empresa, verificada y sin verificar; retrato redondo y descrito de un profesional; e iniciales de quien no lo tiene. |
| Búsqueda de formadores | `buscar.spec.ts` | 6 | Búsqueda por habilidades con resultados ordenados por encaje; el encaje mínimo que recorta la lista y el estado vacío que ofrece la salida; las casillas de habilidad y la ✕ del chip; que un profesional no se encuentre a sí mismo; que un perfil "solo empresas verificadas" lo vea la empresa verificada y no el invitado; y que una URL con parámetros inventados no rompa la búsqueda. |
| Búsqueda de empresas | `buscar-empresas.spec.ts` | 5 | Cambio de pestaña con las búsquedas abiertas de cada empresa; filtro de verificadas; filtrado por el sector de la barra superior; conservación del sector al cambiar de pestaña y soltado de los filtros de la otra; y acceso al perfil desde un resultado. |
| Publicar y cerrar una búsqueda | `publicar-busqueda.spec.ts` | 11 | Publicación visible en las búsquedas de la empresa y en su perfil; aparición en verde en la portada del formador que encaja; rechazo sin habilidades; que un formador no vea el formulario; que sin sesión no se llegue a él; y los cinco efectos del cierre, incluido que el servidor rechace una postulación enviada desde una pestaña abierta antes. La última prueba restituye los datos iniciales. |
| Pantalla de una búsqueda | `busqueda-publica.spec.ts` | 5 | Las tres lecturas de la misma dirección: el formador que se postula, la empresa dueña que ve sus postulaciones, otra empresa que ve la búsqueda pero no las postulaciones; la invitación al invitado; y el 404 de una búsqueda inexistente. |
| Postulaciones de la empresa | `postulaciones.spec.ts` | 7 | Lista de búsquedas con el recuento; postulaciones ordenadas por encaje explicando qué falta; marcado como vistas al abrir la lista; acceso a escribir a esa persona; que de la búsqueda de otra empresa no se vean nunca sus postulaciones; la explicación a un profesional de que esa pantalla es de empresas; y la navegación desde la portada. |
| Decidir una postulación | `decidir-postulacion.spec.ts` | 4 | Aceptar y deshacer; descartar; el estado que ve el profesional en su pantalla y en el feed; y la explicación a una empresa de que "Mis postulaciones" es de profesionales. |
| Mensajería | `mensajes.spec.ts` | 9 | La empresa que escribe a un formador desde su perfil y la respuesta de él; los tres casos en que no se puede escribir, con el motivo; el invitado invitado a crear cuenta; el 404 de una conversación ajena; escribir desde los resultados de la búsqueda; y tres pruebas del límite mensual, incluido que con el cupo lleno el perfil explique el límite y que el cupo lleno no impida escribir a quien ya sigue a la empresa o se ha postulado. |
| Tarjeta de empresa | `tarjeta-empresa.spec.ts` | 5 | Las dos filas de resumen con sus números y sus destinos; el realce de pendientes y su desaparición al decidirlas todas; la empresa gratuita que ve el número pero no la lista; la tarjeta de profesional sin ese bloque; y el recuento de pendientes por búsqueda. |
| Visitas al perfil | `visitas.spec.ts` | 4 | El profesional gratuito que ve la lista con nombre y fecha; el estado vacío, que dice que no ha entrado nadie y no que pague; la empresa premium que ve la lista frente a la gratuita que ve el reclamo; y el rastro que deja una visita. |
| Accesibilidad | `accesibilidad.spec.ts` | 7 | Objetivos táctiles de 44 px en los botones del feed, la barra inferior, las casillas de habilidad, los chips y el desplegable; ausencia de desbordamiento horizontal en la portada y en la búsqueda; y tamaño de letra de 16 px en campos y desplegables, por debajo del cual el móvil hace zoom al enfocarlos. |

**La prueba del flujo principal** (`tests/flujo-principal.spec.ts`) recorre de extremo a extremo los cinco pasos del producto: la empresa inicia sesión y ve el feed de su sector; busca un formador por sector y habilidades; abre su perfil y le escribe; el formador inicia sesión, ve la búsqueda publicada y se postula; y la empresa ve la postulación ordenada por encaje. Se ejecuta con dos cuentas concretas de los datos iniciales, elegidas porque son la única pareja en la que el formador no se ha postulado todavía y además encaja de verdad (67 %). Esa dependencia está anotada: si se cambian los datos iniciales, esta prueba es la primera que hay que revisar.

Dos detalles de técnica de prueba que han resultado necesarios:

- **Las pruebas de maquetación comprueban posición y ancho con `boundingBox`, no visibilidad.** El motivo se explica en el apartado de problemas encontrados.
- **Los selectores de sector ocultan el `input` real con `sr-only`** para poder dibujar la pastilla de color. Playwright no puede marcar un elemento oculto, así que las pruebas **pulsan la etiqueta** —que es además lo que hace una persona— y comprueban después que el `input` quedó marcado.
- **Las pruebas que dependen del cupo mensual cuentan lo que ya hay**, en lugar de suponer que el mes empieza a cero: los datos iniciales ya gastan una conversación del cupo de una de las empresas.

#### Nivel 3: verificación de tipos y linter

`npx tsc --noEmit` comprueba el proyecto completo con `strict: true`, sin `any` y con los tipos derivados de Prisma y de Zod en lugar de duplicados a mano. El linter se configura en `eslint.config.mjs` sobre `eslint-config-next/core-web-vitals` y `eslint-config-next/typescript`, lo que aporta reglas con información de tipos; es precisamente esa capacidad la que ha fijado la versión de TypeScript en 6.0.3.

### 6.3 Datos iniciales

La base de datos se rellena con `prisma/seed.ts`, declarado en `prisma7.config.ts` y ejecutado con `tsx` mediante `npm run db:seed`.

**El script es idempotente.** Realiza 24 operaciones `upsert` sobre **claves estables** —el correo de cada cuenta, la clave de cada empresa, el código de cada sector y de cada habilidad, el identificador textual de cada búsqueda, postulación, conversación y visita— en lugar de insertar sin más. Puede volver a ejecutarse tantas veces como se quiera sin duplicar nada, lo que permite restablecer el estado de referencia antes de una tanda de pruebas.

**Contenido, todo ficticio:** 4 sectores, 26 habilidades repartidas entre ellos, **16 usuarios** (4 empresas con logotipo —una sin verificar y una premium a propósito— y 12 profesionales, 3 por sector, 7 de ellos con retrato), certificaciones y cursos coherentes con cada sector, **20 publicaciones** de los cuatro tipos, **5 búsquedas**, **9 postulaciones**, conexiones, seguimientos y alianzas, **4 conversaciones** y **10 visitas de perfil**. No hay ninguna persona ni empresa real; las tecnologías y certificaciones sí son reales (Kubernetes, OSCP y similares), porque la taxonomía tiene que ser creíble.

**Los correos y las webs usan el dominio reservado `.test`** (por ejemplo, `admin@nebulasec-academy.test`). El dominio de primer nivel `.test` está reservado por la norma RFC 2606 y **no puede existir en Internet**, de modo que ningún correo de prueba puede acabar enviándose a una persona real ni ninguna web ficticia puede apuntar a un sitio que exista. Una de las empresas mantiene a propósito un correo cuyo dominio no coincide con su web, para poder reproducir el caso de la empresa sin distintivo.

**El seed se niega a ejecutarse en producción.** La primera instrucción de su función principal comprueba `NODE_ENV` y lanza un error si vale `production`, con el motivo escrito en el propio mensaje: estas cuentas comparten una contraseña conocida y documentada, y varias están marcadas como verificadas o premium sin haber pasado por ninguna comprobación. Antes de cualquier publicación en Internet hay que eliminar las cuentas de prueba y no ejecutar nunca el seed contra la base de datos de producción.

Hay una consecuencia conocida de la idempotencia que conviene anotar: **cambiar los identificadores del seed exige vaciar la base de datos**. Si se modifica una de las claves estables —como ocurrió al pasar todos los dominios a `.test`—, el `upsert` no reconoce las filas antiguas y crea otras nuevas al lado, dejando la base duplicada y a medias. En ese caso el procedimiento es vaciarla y rellenarla.

### 6.4 Problemas encontrados y cómo se resolvieron

#### La trampa de Tailwind 4: variante nombrada frente a variante arbitraria

**Problema.** La portada declaraba sus columnas con dos variantes sobre la misma propiedad: `lg:grid-cols-[240px_minmax(0,1fr)]` y `min-[1180px]:grid-cols-[240px_minmax(0,1fr)_300px]`.

**Síntoma.** La tercera columna no existía en ningún ancho de ventana. Sus tarjetas caían a la fila siguiente, con 240 px de ancho, **ni siquiera en una pantalla de 1900 px**.

**Causa.** Tailwind 4 **genera las variantes nombradas (`lg:`) después de las arbitrarias (`min-[1180px]:`)** en la hoja de estilos. A cualquier ancho igual o superior a 1180 px las dos reglas aplican y, al tener la misma especificidad, gana la última declarada: la de dos columnas. El conflicto no se resolvía por especificidad, como sugería la lectura del código, sino por orden del CSS.

**Solución.** Una sola variante por propiedad en un mismo elemento, y preferencia por las nombradas. La portada usa hoy un único punto de corte (`lg:`, 1024 px) para la retícula de dos columnas. Si hace falta un ancho que no existe en la escala, no se mezcla con una variante nombrada sobre la misma propiedad.

**Lección metodológica, que es lo más valioso del episodio.** El fallo **se descubrió midiendo con el navegador, no leyendo el CSS**: la lectura del código no revela el orden de generación. Y la prueba de navegador que ya existía **no lo detectó**, porque solo comprobaba que el texto de la columna *se viera* —y se veía, en el sitio equivocado y con el ancho equivocado—. Desde entonces, las pruebas de maquetación comprueban **posición y ancho con `boundingBox`**, no visibilidad: `tests/portada.spec.ts` verifica que la columna derecha mide exactamente 300 px, que empieza a la derecha del feed y que el feed se queda con el resto, y lo hace con dos tipos de cuenta y a 1024 px y 1900 px.

#### `prisma migrate dev` ya no regenera el cliente en Prisma 7

**Problema.** Tras aplicar la migración de autenticación, Better Auth informaba de que faltaban las tablas `user`, `session`, `account` y `verification`.

**Síntoma.** Un error de "tablas que faltan" **cuando las tablas sí existían** en la base de datos, comprobado directamente contra PostgreSQL.

**Causa.** En Prisma 7, `prisma migrate dev` **ya no regenera el cliente** como hacía en versiones anteriores. El cliente generado en `src/generated/prisma` seguía siendo el de antes de la migración y no conocía esos modelos; el mensaje de error, redactado para el caso habitual, apuntaba a la base de datos en lugar de al cliente.

**Solución.** La generación del cliente se encadena a los scripts que modifican el esquema, mediante *hooks* `post*` de npm: `postdb:migrate` y `postdb:reset` ejecutan `prisma generate`, y un `postinstall` lo hace al instalar las dependencias. Queda además anotada la regla de diagnóstico: si vuelve a aparecer un error de "tabla que falta" y la tabla está en la base de datos, el cliente generado está obsoleto y basta con `npx prisma generate`.

#### Hay que reiniciar el servidor de desarrollo tras una migración, y no solo tras una migración

**Problema.** Después de eliminar la columna `modalidades` del perfil profesional, el registro de profesional seguía fallando.

**Síntoma.** El mismo código fallaba contra el servidor de desarrollo que ya estaba en marcha y funcionaba contra uno recién arrancado.

**Causa.** El proceso de `npm run dev` conserva el cliente de Prisma anterior cargado en memoria. Recompilar al guardar no lo recarga, aunque el archivo generado ya esté al día.

**Solución.** Reiniciar `npm run dev` después de cada migración. Y el mismo síntoma apareció con **un cambio en un componente** (el selector de sector): el servidor seguía sirviendo la versión anterior y las pastillas de sector salían sin marcar. De ahí la regla práctica que se adoptó: **si una prueba de navegador falla por algo que se acaba de cambiar y el HTML parece de la versión anterior, reiniciar el servidor antes de buscar el error en el código.**

Un problema de la misma familia afectó al propio script de datos iniciales: se ejecuta con `tsx` y sus importaciones se evalúan antes que `dotenv`. `npm run db:seed` funciona porque `prisma7.config.ts` carga el entorno antes; ejecutando `tsx prisma/seed.ts` directamente hay que pasar `DATABASE_URL` por delante del comando.

#### El esquema de las tablas de Better Auth

**Problema.** Había que declarar en `prisma/schema.prisma` las tablas que la librería de autenticación espera.

**Síntoma.** La CLI oficial de la librería (`@better-auth/cli`) estaba en la versión 1.4.21 mientras la librería instalada era la 1.7.25, y la documentación en línea no se correspondía exactamente con la versión instalada.

**Causa.** La herramienta de generación del esquema va por detrás de la librería, de modo que habría producido tablas desparejadas de lo que la librería usa en tiempo de ejecución: un desajuste que no se manifiesta al compilar, sino al ejecutar.

**Solución.** El esquema se obtuvo **de la versión instalada**, invocando `getAuthTables()` de `better-auth/db` con las opciones reales de configuración, y se transcribió a Prisma conservando los nombres de campo en inglés. Queda documentado el procedimiento para regenerarlo si se actualiza la librería.

De ese trabajo salió además un detalle con consecuencias prácticas: **la tabla de usuarios se llama `user`**, que es palabra reservada en PostgreSQL. Prisma la entrecomilla por sí solo, pero en cualquier consulta escrita a mano hay que escribir `SELECT * FROM "user";`.

#### React vacía los campos de un formulario al terminar una *server action*

**Problema.** La pantalla de edición de perfil perdía el contenido de los campos.

**Síntoma.** Dos manifestaciones del mismo fallo: al guardar correctamente, el formulario se quedaba en blanco aunque el dato sí se hubiera guardado; y al fallar la validación, se perdía todo lo escrito, que es justo lo que la persona necesita conservar para corregirlo.

**Causa.** React **vacía los campos de un formulario en cuanto termina una *server action***, también los campos controlados.

**Solución.** Dos piezas combinadas. Primera, **estado de React en cada campo**, para que lo escrito no viva solo en el DOM. Segunda, una **`key` en el elemento `<form>` que cambia con cada resultado de la acción**, de modo que el DOM se vuelva a montar a partir de ese estado. El incremento de la `key` se hace **durante el render** y no en un `useEffect`: es el patrón que React documenta para reaccionar a un cambio de valor, evita un segundo pintado y, además, el linter del proyecto rechaza `setState` dentro de un efecto. La lógica está encapsulada en un *hook* propio, `useMontajeTrasAccion`, reutilizado por los formularios de edición.

#### El paso de argumentos en los scripts de npm encadenados con `&&`

**Problema.** Los scripts `db:migrate` y `db:reset` encadenaban dos comandos con `&&`.

**Síntoma.** `npm run db:migrate -- --name x` no asignaba el nombre a la migración: `prisma migrate dev` se quedaba esperando que se escribiera un nombre, y el aviso no llegaba a verse.

**Causa.** Con dos comandos encadenados, npm anexa los argumentos de `--` al **final de la cadena**, es decir, al segundo comando, no al que los necesita.

**Solución.** Cada script es ahora **un solo comando**, y `prisma generate` se ejecuta en un *hook* `post*` de npm. Así los argumentos llegan siempre al comando correcto.

#### Las capturas de la bienvenida hay que tomarlas contra `build` + `start`

**Problema.** Las tres capturas reales de la aplicación que ilustran la pantalla de bienvenida salían con un elemento extraño superpuesto a la barra inferior.

**Síntoma.** El indicador de desarrollo de Next aparecía en las imágenes, encima de la barra inferior de navegación, y no se podía ocultar desde el DOM.

**Causa.** Ese indicador vive en un *shadow root*: no está en el DOM accesible, así que ninguna regla de estilo ni ninguna manipulación desde la página lo elimina.

**Solución.** Las capturas se toman **contra `npm run build` seguido de `npm run start`**, nunca contra `npm run dev`, y a un ancho de ventana de 390 px, que es ancho de móvil real y no un recorte de una captura de escritorio: una captura ancha reducida a una columna de móvil deja el texto ilegible. Queda anotado el límite de esta solución: las capturas son archivos de `public/landing/`, no se generan solas, y **envejecen con los datos iniciales**; la prueba de navegador comprueba que cargan y que cada una tiene su descripción, no que sigan contando lo mismo.

#### El aviso de `npm audit`

**Problema.** `npm audit` informa de 16 vulnerabilidades de severidad alta.

**Síntoma.** Un recuento alarmante en un proyecto con pocas dependencias directas.

**Causa.** Las 16 son **una sola**: una vulnerabilidad de denegación de servicio por expresión regular (ReDoS) en `picomatch`, identificada como GHSA-fc5q-39xc-vjpf, que aparece 16 veces porque de ella dependen ESLint, Vite y Vitest por distintos caminos. Es una dependencia de **herramienta de desarrollo**: no llega al programa que se ejecuta y no es alcanzable desde datos introducidos por un usuario.

**Solución.** Se acepta y se anota. Lo que npm propone como arreglo automático es **bajar de versión** las herramientas afectadas (Vitest 3, `eslint-config-next` 16.3), lo que degradaría el entorno de pruebas y el linter para corregir algo que no es alcanzable. No se ejecuta `npm audit fix --force`. Queda pendiente revisarlo cuando `picomatch` publique una versión corregida.

Un episodio emparentado: `prisma init` añade al proyecto elementos no solicitados —descarga complementos de terceros, crea archivos de bloqueo propios y un `.env` con credenciales de ejemplo—. Se eliminaron todos, entre otras razones porque varios de esos complementos empujaban a Prisma 8 y a una base de datos en la nube, en contra de lo decidido en el proyecto.

### 6.5 Accesibilidad y privacidad como parte del desarrollo

Ninguna de las dos se ha tratado como una revisión final, sino como parte de la construcción de cada pantalla. El detalle completo corresponde a los apartados de diseño visual y de tratamiento de datos; aquí constan los puntos que afectaron directamente al desarrollo y a las pruebas:

- **Contraste verificado** contra los criterios AA, con los tokens de color fijados en un único sitio.
- **El color nunca es la única señal.** En el feed, el fondo verde indica que una búsqueda encaja con quien la mira y la franja lateral verde indica que la publica una empresa: son dos señales distintas, y en los dos casos el porcentaje y la barra de encaje se muestran siempre, con encaje alto o bajo. No se usan el rojo ni el ámbar: el color marca la presencia de encaje, nunca su falta.
- **Foco de teclado visible** en todos los elementos interactivos, con el mismo anillo en toda la aplicación.
- **Objetivos táctiles de 44 px y texto de 16 px en los campos**, comprobados por pruebas de navegador que miden la caja real y el tamaño de letra calculado, no la declaración de clases.
- **Las descripciones de imagen se escriben a mano, mirando cada imagen.** Las de los retratos de los datos iniciales viven en `src/lib/retratos.ts`, indexadas por la ruta del archivo. Los logotipos de empresa, en cambio, se marcan como decorativos (`alt=""`): son marcas geométricas cuyo significado es el nombre de la empresa, y ese nombre va escrito al lado, de modo que describirlos hacía que un lector de pantalla lo repitiera dos veces. En las publicaciones, **sin descripción la imagen no se muestra**: un texto alternativo generado automáticamente no describe nada.
- **Tratamiento de datos personales.** La visibilidad del perfil es un campo principal y editable por su titular, y se respeta en cada consulta, no al pintar. El registro de visitas no guarda nada de quien entra en modo invitado, porque no hay identidad que guardar, ni de quien visita su propio perfil, y no duplica visitas recientes del mismo visitante. La lista de visitas solo se consulta para mostrársela al titular del perfil, y si el plan no da derecho a verla **la tabla ni se consulta**: lo que no se lee no se puede filtrar mal al pintar. Los permisos de mensajería y el límite mensual de conversaciones nuevas existen precisamente para evitar el contacto no deseado.

---

## 7. Resultado y conclusiones

### 7.1 Qué se ha obtenido

El resultado del proyecto es una aplicación web completa y funcional, ejecutable en un entorno
local, con los siguientes datos verificables:

| Magnitud | Valor |
|---|---|
| Pantallas con ruta propia | 16 |
| Archivos TypeScript y TSX escritos a mano en `src/` | 142 (más 36 del cliente de base de datos generado) |
| Líneas de código propio, sin contar el cliente generado | 12 569 |
| Tablas en el modelo de datos | 28, en 5 migraciones aplicadas |
| Pruebas unitarias | 137, en 12 archivos |
| Pruebas de navegador | 109 casos ejecutados, en 19 especificaciones |
| Usuarios en los datos iniciales | 16 (4 empresas y 12 profesionales) |
| Taxonomía | 4 sectores y 26 habilidades |
| Contenido inicial | 20 publicaciones, 5 búsquedas, 9 postulaciones, 4 conversaciones y 10 visitas |

Todas las funcionalidades que el documento de producto marcaba como no recortables están
construidas y probadas de extremo a extremo: cuentas, perfiles, el feed con sus cuatro tipos de
publicación, el modo invitado, la búsqueda, las búsquedas publicadas con postulación, la mensajería
y el flujo principal completo.

### 7.2 Grado de cumplimiento de los objetivos

Los nueve objetivos específicos enunciados en la introducción se han alcanzado. Dos
funcionalidades quedaron pendientes de forma deliberada y documentada, siguiendo el orden de
recortes acordado por anticipado:

1. **Exportar a CSV las postulaciones de una búsqueda**, decidida como tercera y última función
   premium de empresa. No se ha construido, y por eso no se nombra en la tabla de precios de la
   página de bienvenida: no se anuncia lo que no existe.
2. **Alianzas editables**, es decir, que una empresa proponga una alianza a otra y esta la acepte o
   la rechace. Las alianzas se muestran en ambos perfiles, pero todas provienen de los datos
   iniciales. El modelo de datos está completo, por lo que lo que falta es la pantalla y las
   acciones, no el esquema.

Ninguna de las dos afecta al flujo principal.

### 7.3 Conclusiones

**La especialización es una decisión de arquitectura, no solo de marketing.** Acotar la plataforma
a cuatro sectores y a una taxonomía cerrada de habilidades es lo que hace posible el indicador de
encaje. Con habilidades en texto libre no habría nada comparable y el porcentaje no significaría
nada. El diferenciador del producto y la restricción del modelo de datos son la misma decisión
vista desde dos lados.

**Calcular el encaje en un único lugar evitó una clase entera de defectos.** El mismo código puro
alimenta el feed, la búsqueda, las sugerencias y la lista de postulaciones. De haberse duplicado,
una pantalla habría acabado afirmando un porcentaje distinto del de otra para el mismo par de
perfil y búsqueda, y la credibilidad del indicador es precisamente lo que sostiene el producto.

**Las reglas de permiso solo valen si se comprueban en el servidor.** Ocultar un botón no es una
medida de seguridad. Cada regla relevante —quién puede escribir a quién, quién puede resolver una
postulación, si una búsqueda cerrada admite candidaturas, quién ve la lista de visitas— se verifica
en la consulta o en la acción de servidor, y varias tienen pruebas específicas de acceso denegado
que no pueden provocarse desde la interfaz.

**Decidir el orden de los recortes antes de necesitarlo evitó dejar cosas a medias.** Al fijar por
escrito y con antelación qué se recortaría primero, las decisiones de alcance se tomaron con
criterio en lugar de por agotamiento del plazo. El resultado es un producto con menos
funcionalidades de las imaginadas al principio, pero sin funcionalidades incompletas.

**Las pruebas de navegador detectaron lo que las unitarias no podían.** Dos defectos relevantes
—una columna de la portada que no aparecía en ningún ancho de pantalla y un servidor de desarrollo
que servía código obsoleto— eran invisibles para las pruebas unitarias y para la lectura del
código. La lección aplicada fue que una prueba de maquetación debe comprobar posición y tamaño, no
solo que un texto esté visible.

**La honestidad en la interfaz tiene coste de diseño y merece la pena.** Decir que el premium
todavía no se puede contratar, que el precio es orientativo, que una sección legal aún no existe o
que una postulación ha sido descartada obliga a escribir más y a explicar mejor. También es lo que
permite publicar una página de precios sin prometer nada falso.

### 7.4 Limitaciones conocidas

Se recogen aquí con precisión, porque forman parte del resultado:

- El encaje y el número de búsquedas abiertas se calculan en memoria, lo que impone un tope de 200
  perfiles por consulta de búsqueda. Con el volumen actual no se alcanza, y la interfaz avisa si se
  alcanzara.
- La mensajería no es en tiempo real: el hilo se refresca cada cinco segundos y el aviso de
  mensajes sin leer se corrige en el siguiente refresco.
- Varias listas están acotadas sin paginación en pantalla (sub-listados de perfil, mensajes de un
  hilo, postulaciones de una búsqueda).
- No existe subida de imágenes: los retratos y logotipos provienen de los datos iniciales y las
  cuentas nuevas muestran sus iniciales. Cinco de los doce profesionales del seed no tienen retrato.
- El envío de correo se simula: el enlace de confirmación se imprime en la consola del servidor.
- No hay notificaciones: el usuario descubre los cambios al entrar.
- Las capturas de la página de bienvenida son imágenes fijas tomadas a mano, por lo que envejecen
  si cambian los datos iniciales o la interfaz.
- Las cuentas de prueba comparten una contraseña conocida y algunas están marcadas como verificadas
  o premium sin haber pasado ninguna comprobación. Deben eliminarse antes de cualquier despliegue;
  el script de datos iniciales se niega a ejecutarse en un entorno de producción.

---

## 8. Líneas futuras

Se enumeran por orden de prioridad, distinguiendo lo que ya está decidido de lo que requeriría una
decisión previa.

### 8.1 Completar lo decidido y no construido

1. **Exportar a CSV las postulaciones de una búsqueda.** Tercera función premium de empresa, ya
   decidida. Al construirla, la tabla de precios de la bienvenida gana una fila y el aviso previo
   pasa de nombrar dos diferencias a nombrar tres.
2. **Alianzas editables.** Proponer, aceptar y rechazar alianzas entre empresas. El modelo de datos
   ya contempla los tres estados, el par ordenado y quién la propuso; en forma es equivalente a
   aceptar o descartar una postulación.

### 8.2 Condiciones para salir a internet

3. **Publicación en internet**: alojamiento, dominio, base de datos gestionada y variables de
   entorno de producción. Antes de ello, eliminar las cuentas de prueba y no ejecutar nunca el
   script de datos iniciales contra la base de producción.
4. **Envío real de correo electrónico**, imprescindible para que la confirmación de cuenta y la
   verificación por dominio funcionen fuera del entorno local.
5. **Textos legales**: política de privacidad y términos de uso. La política de privacidad es
   obligatoria antes del registro conforme a los artículos 13 y 14 del RGPD, y hay dos tratamientos
   que exigen explicación expresa: el propio registro y el registro de quién visita cada perfil. Las
   cookies actuales —sesión y modo invitado— son técnicamente necesarias y están exentas de
   consentimiento según el artículo 22.2 de la Ley 34/2002, por lo que hoy no sería necesario un
   banner; sí lo sería al incorporar analítica.
6. **Pasarela de pago y facturación**, condición para que el plan premium deje de ser un dato
   asignado a mano y pueda contratarse. Requiere decidir quién factura y con qué proveedor de cobro.

### 8.3 Funcionalidad de producto

7. **Subida de imágenes** por parte de los usuarios, con la descripción textual viajando junto a la
   imagen en la base de datos, igual que ya ocurre con las imágenes de publicación.
8. **Notificaciones** de los hechos que hoy el usuario solo descubre al entrar: una postulación
   nueva, una aceptación, un mensaje.
9. **Mensajería en tiempo real**, sustituyendo el refresco periódico.
10. **Editar una búsqueda publicada** y, en su caso, reabrir una búsqueda cerrada. Ambas quedaron
    fuera a propósito; reabrir exigiría además decidir qué ocurre con las decisiones ya tomadas
    sobre sus postulaciones.
11. **Edición avanzada de perfiles**: certificaciones, cursos impartidos y creados, y alianzas, que
    hoy se muestran pero no se editan.
12. **Seguimiento entre empresas desde la interfaz**: la tabla existe y la columna de sugerencias
    muestra empresas del sector, pero no hay acción equivalente a seguir.
13. **Modo de navegación privada**, para quien no desee dejar rastro al visitar un perfil, como
    contrapeso al registro de visitas.

### 8.4 Crecimiento técnico

14. **Paginación en base de datos y persistencia o indexación del encaje**, para superar el tope de
    200 perfiles por consulta. Haría falta al menos un índice sobre visibilidad y sector en los
    perfiles profesionales.
15. **Internacionalización**: el mercado inicial es España en español, pero conviene preparar el
    código para varios idiomas, como ya se anotó al definir el producto.
16. **Modo oscuro**: los tonos necesarios están verificados y documentados, y comentados en el
    bloque de tokens, por lo que podría activarse sin rehacer componentes. Requiere volver a
    comprobar el contraste antes de publicarlo.
17. **Ampliar la taxonomía**: más sectores y más habilidades por sector, con el cuidado de que el
    sector sigue decidiendo quién ve una búsqueda y alguna habilidad pertenece a dos sectores.
