// Datos iniciales. Todo ficticio. Idempotente: se puede ejecutar varias veces.
//
// Las contraseñas las cifra Better Auth (nunca se escriben a mano): se crean
// las cuentas con `auth.api.signUpEmail` y después se completa con Prisma lo
// que ese endpoint no cubre (emailVerified, plan).
//
// Importante: DATABASE_URL tiene que estar en el entorno ANTES de que arranque
// este proceso, porque las importaciones (que acaban cargando `src/server/db.ts`)
// se evalúan antes que cualquier `dotenv.config()` de este archivo. Por eso
// `npm run db:seed` solo funciona si ya hay un `.env.local` cargado por un
// proceso padre, o si se invoca con `DATABASE_URL=... tsx prisma/seed.ts`.
import { config } from "dotenv";

config({ path: ".env.local" });

import { PrismaPg } from "@prisma/adapter-pg";

import { auth } from "../src/server/auth/config";
import {
  Disponibilidad,
  EstadoAlianza,
  EstadoBusqueda,
  EstadoConexion,
  EstadoPostulacion,
  Modalidad,
  NivelHabilidad,
  PrismaClient,
  RolCurso,
  TipoPublicacion,
} from "../src/generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const PASSWORD_DEMO = "formalink123";

// ─────────────────────────────────────────────────────────────────────────
// Sectores (ya existían)
// ─────────────────────────────────────────────────────────────────────────

const SECTORES = [
  { codigo: "ciberseguridad", nombre: "Ciberseguridad", color: "#9D174D" },
  { codigo: "cloud-devops", nombre: "Cloud y DevOps", color: "#0369A1" },
  { codigo: "desarrollo-software", nombre: "Desarrollo de software", color: "#C2410C" },
  { codigo: "datos-ia", nombre: "Datos e IA", color: "#7C3AED" },
] as const;

// ─────────────────────────────────────────────────────────────────────────
// Habilidades (taxonomía controlada) y su relación con los sectores.
// ─────────────────────────────────────────────────────────────────────────

const HABILIDADES: { codigo: string; nombre: string; sectores: string[] }[] = [
  // Ciberseguridad
  { codigo: "pentesting-web", nombre: "Pentesting web", sectores: ["ciberseguridad"] },
  { codigo: "pentesting-redes", nombre: "Pentesting de redes", sectores: ["ciberseguridad"] },
  { codigo: "analisis-malware", nombre: "Análisis de malware", sectores: ["ciberseguridad"] },
  { codigo: "respuesta-incidentes", nombre: "Respuesta a incidentes", sectores: ["ciberseguridad"] },
  { codigo: "hacking-etico", nombre: "Hacking ético", sectores: ["ciberseguridad"] },
  { codigo: "ingenieria-social", nombre: "Ingeniería social", sectores: ["ciberseguridad"] },
  // Cloud y DevOps
  { codigo: "kubernetes", nombre: "Kubernetes", sectores: ["cloud-devops"] },
  { codigo: "docker", nombre: "Docker", sectores: ["cloud-devops"] },
  { codigo: "terraform", nombre: "Terraform", sectores: ["cloud-devops"] },
  { codigo: "aws", nombre: "AWS", sectores: ["cloud-devops"] },
  { codigo: "azure", nombre: "Azure", sectores: ["cloud-devops"] },
  { codigo: "ci-cd", nombre: "Integración y despliegue continuo", sectores: ["cloud-devops"] },
  // Desarrollo de software
  { codigo: "react", nombre: "React", sectores: ["desarrollo-software"] },
  { codigo: "nodejs", nombre: "Node.js", sectores: ["desarrollo-software"] },
  { codigo: "typescript", nombre: "TypeScript", sectores: ["desarrollo-software"] },
  { codigo: "java-spring", nombre: "Java y Spring", sectores: ["desarrollo-software"] },
  { codigo: "kotlin", nombre: "Kotlin", sectores: ["desarrollo-software"] },
  { codigo: "swift", nombre: "Swift", sectores: ["desarrollo-software"] },
  { codigo: "testing-automatizado", nombre: "Testing automatizado", sectores: ["desarrollo-software"] },
  // Datos e IA
  { codigo: "python", nombre: "Python", sectores: ["datos-ia"] },
  { codigo: "machine-learning", nombre: "Machine learning", sectores: ["datos-ia"] },
  { codigo: "deep-learning", nombre: "Deep learning", sectores: ["datos-ia"] },
  { codigo: "sql", nombre: "SQL", sectores: ["datos-ia"] },
  { codigo: "mlops", nombre: "MLOps", sectores: ["datos-ia"] },
  { codigo: "powerbi", nombre: "Power BI", sectores: ["datos-ia"] },
  // Compartida entre dos sectores (ejemplo de habilidad multi-sector)
  { codigo: "linux", nombre: "Linux", sectores: ["ciberseguridad", "cloud-devops"] },
];

// ─────────────────────────────────────────────────────────────────────────
// Empresas (4), una por sector. CodeCrafters se registra con un correo que
// no coincide con su web: por eso queda sin distintivo de verificación.
//
// NébulaSec es la única **premium**, y el premium solo existe para empresas
// (docs/producto.md). Sirve para enseñar lo que desbloquea el plan: la lista
// de quién ha visto tu perfil y las 100 conversaciones nuevas al mes en vez
// de 15. Las otras tres son gratuitas, que es lo que verá la mayoría.
//
// Los logotipos son SVG hechos a mano en `public/seed/`, uno por empresa y
// con el color de su sector (docs/producto.md: logotipos para las empresas,
// guardados en el proyecto). Son dibujos geométricos sencillos, no marcas
// de nadie: estas cuatro empresas no existen.
// ─────────────────────────────────────────────────────────────────────────

const EMPRESAS = [
  {
    clave: "nebulasec",
    nombre: "NébulaSec Academy",
    descripcion:
      "Academia especializada en ciberseguridad ofensiva y defensiva: pentesting, respuesta a incidentes y hacking ético.",
    web: "https://www.nebulasec-academy.test",
    logo: "/seed/nebulasec.svg",
    email: "admin@nebulasec-academy.test",
    plan: "PREMIUM",
    sectores: ["ciberseguridad"],
    verificada: true,
    dominioVerificado: "nebulasec-academy.test",
  },
  {
    clave: "cloudforge",
    nombre: "CloudForge Training",
    descripcion:
      "Formación práctica en cloud, contenedores y automatización de infraestructura para equipos DevOps.",
    web: "https://www.cloudforge-training.test",
    logo: "/seed/cloudforge.svg",
    email: "hola@cloudforge-training.test",
    plan: "GRATUITO",
    sectores: ["cloud-devops"],
    verificada: true,
    dominioVerificado: "cloudforge-training.test",
  },
  {
    clave: "codecrafters",
    nombre: "CodeCrafters School",
    descripcion: "Escuela de desarrollo de software full-stack, con bootcamps y cursos online.",
    web: "https://www.codecrafters-school.test",
    logo: "/seed/codecrafters.svg",
    // Dominio de correo distinto al de la web: se registra, pero sin distintivo.
    email: "admin.codecrafters@correo-personal.test",
    plan: "GRATUITO",
    sectores: ["desarrollo-software"],
    verificada: false,
    dominioVerificado: null as string | null,
  },
  {
    clave: "datamind",
    nombre: "DataMind Academy",
    descripcion: "Formación en ciencia de datos, machine learning y MLOps para equipos técnicos.",
    web: "https://www.datamind-academy.test",
    logo: "/seed/datamind.svg",
    email: "contacto@datamind-academy.test",
    plan: "GRATUITO",
    sectores: ["datos-ia"],
    verificada: true,
    dominioVerificado: "datamind-academy.test",
  },
] as const;

// ─────────────────────────────────────────────────────────────────────────
// Profesionales (12), 3 por sector. Todos ficticios.
// ─────────────────────────────────────────────────────────────────────────

type DatosProfesional = {
  clave: string;
  nombre: string;
  email: string;
  sector: string;
  titular: string;
  resumen: string;
  ubicacion: string;
  disponibilidad: Disponibilidad;
  /**
   * Retrato en `public/seed/`. Solo lo tienen algunos: los demás se ven con
   * sus iniciales, que es lo que verá cualquier cuenta nueva mientras no haya
   * subida de imágenes (docs/producto.md). Cada retrato lleva su descripción
   * escrita a mano en `src/lib/retratos.ts`.
   */
  foto?: string;
  habilidades: { codigo: string; nivel: NivelHabilidad }[];
};

// Ningún profesional lleva plan: el premium es solo de las cuentas de empresa
// (docs/producto.md). Todos quedan en GRATUITO, que es lo único que hay para
// un formador, y todos ven la lista de quién ha visto su perfil.
const PROFESIONALES: DatosProfesional[] = [
  // Ciberseguridad
  {
    clave: "lucia",
    nombre: "Lucía Fernández Prada",
    email: "lucia.fernandez@correo-demo.test",
    foto: "/seed/lucia-fernandez.png",
    sector: "ciberseguridad",
    titular: "Pentester senior y formadora de hacking ético",
    resumen:
      "Más de 8 años auditando aplicaciones web y redes corporativas. Imparte el curso de Pentesting Web Avanzado.",
    ubicacion: "Madrid, España",
    disponibilidad: Disponibilidad.DISPONIBLE,
    habilidades: [
      { codigo: "pentesting-web", nivel: NivelHabilidad.EXPERTO },
      { codigo: "pentesting-redes", nivel: NivelHabilidad.AVANZADO },
      { codigo: "hacking-etico", nivel: NivelHabilidad.EXPERTO },
      { codigo: "linux", nivel: NivelHabilidad.AVANZADO },
    ],
  },
  {
    clave: "mateo",
    nombre: "Mateo Herrera Solís",
    email: "mateo.herrera@correo-demo.test",
    foto: "/seed/mateo-herrera.png",
    sector: "ciberseguridad",
    titular: "Analista de ciberinteligencia y respuesta a incidentes",
    resumen: "Forma equipos de SOC en detección y contención de incidentes de seguridad.",
    ubicacion: "Sevilla, España",
    disponibilidad: Disponibilidad.DISPONIBLE,
    habilidades: [
      { codigo: "respuesta-incidentes", nivel: NivelHabilidad.EXPERTO },
      { codigo: "analisis-malware", nivel: NivelHabilidad.AVANZADO },
      { codigo: "ingenieria-social", nivel: NivelHabilidad.INTERMEDIO },
    ],
  },
  {
    clave: "marina",
    nombre: "Marina Costa Bravo",
    email: "marina.costa@correo-demo.test",
    foto: "/seed/marina-costa.png",
    sector: "ciberseguridad",
    titular: "Creadora de contenido y laboratorios de hacking ético",
    resumen: "Diseña retos de CTF y materiales didácticos para academias de ciberseguridad.",
    ubicacion: "A Coruña, España",
    disponibilidad: Disponibilidad.NO_DISPONIBLE,
    habilidades: [
      { codigo: "hacking-etico", nivel: NivelHabilidad.AVANZADO },
      { codigo: "pentesting-web", nivel: NivelHabilidad.INTERMEDIO },
      { codigo: "ingenieria-social", nivel: NivelHabilidad.AVANZADO },
    ],
  },
  // Cloud y DevOps
  {
    clave: "diego",
    nombre: "Diego Salazar Moreno",
    email: "diego.salazar@correo-demo.test",
    foto: "/seed/diego-salazar.png",
    sector: "cloud-devops",
    titular: "Site Reliability Engineer y formador de Kubernetes",
    resumen: "Ayuda a equipos a migrar a Kubernetes sin tiempos de caída.",
    ubicacion: "Barcelona, España",
    disponibilidad: Disponibilidad.DISPONIBLE,
    habilidades: [
      { codigo: "kubernetes", nivel: NivelHabilidad.EXPERTO },
      { codigo: "docker", nivel: NivelHabilidad.EXPERTO },
      { codigo: "ci-cd", nivel: NivelHabilidad.AVANZADO },
      { codigo: "linux", nivel: NivelHabilidad.AVANZADO },
    ],
  },
  {
    clave: "paula",
    nombre: "Paula Ibáñez Cortés",
    email: "paula.ibanez@correo-demo.test",
    foto: "/seed/paula-ibanez.png",
    sector: "cloud-devops",
    titular: "Instructora DevOps especializada en Terraform y AWS",
    resumen: "Enseña infraestructura como código a equipos que empiezan en la nube.",
    ubicacion: "Zaragoza, España",
    disponibilidad: Disponibilidad.DISPONIBLE,
    habilidades: [
      { codigo: "terraform", nivel: NivelHabilidad.EXPERTO },
      { codigo: "aws", nivel: NivelHabilidad.AVANZADO },
      { codigo: "ci-cd", nivel: NivelHabilidad.INTERMEDIO },
      { codigo: "docker", nivel: NivelHabilidad.BASICO },
    ],
  },
  {
    clave: "ruben",
    nombre: "Rubén Alcázar Nieto",
    email: "ruben.alcazar@correo-demo.test",
    foto: "/seed/ruben-alcazar.png",
    sector: "cloud-devops",
    titular: "Arquitecto cloud multi-nube",
    resumen: "Diseña arquitecturas en AWS y Azure para despliegues críticos.",
    ubicacion: "Valencia, España",
    disponibilidad: Disponibilidad.DISPONIBLE,
    habilidades: [
      { codigo: "aws", nivel: NivelHabilidad.EXPERTO },
      { codigo: "azure", nivel: NivelHabilidad.AVANZADO },
      { codigo: "kubernetes", nivel: NivelHabilidad.INTERMEDIO },
    ],
  },
  // Desarrollo de software
  {
    clave: "elena",
    nombre: "Elena Marín Torres",
    email: "elena.marin@correo-demo.test",
    sector: "desarrollo-software",
    titular: "Instructora full-stack de React y Node.js",
    resumen: "Especializada en formar equipos junior en desarrollo web moderno.",
    ubicacion: "Madrid, España",
    disponibilidad: Disponibilidad.DISPONIBLE,
    habilidades: [
      { codigo: "react", nivel: NivelHabilidad.EXPERTO },
      { codigo: "nodejs", nivel: NivelHabilidad.AVANZADO },
      { codigo: "typescript", nivel: NivelHabilidad.AVANZADO },
    ],
  },
  {
    clave: "hugo",
    nombre: "Hugo Pardo Jiménez",
    email: "hugo.pardo@correo-demo.test",
    sector: "desarrollo-software",
    titular: "Creador de contenido backend con Java y Spring",
    resumen: "Autor de materiales de formación backend para bootcamps.",
    ubicacion: "Bilbao, España",
    disponibilidad: Disponibilidad.DISPONIBLE,
    habilidades: [
      { codigo: "java-spring", nivel: NivelHabilidad.EXPERTO },
      { codigo: "testing-automatizado", nivel: NivelHabilidad.AVANZADO },
      { codigo: "nodejs", nivel: NivelHabilidad.BASICO },
    ],
  },
  {
    clave: "carla",
    nombre: "Carla Esteban Rivas",
    email: "carla.esteban@correo-demo.test",
    sector: "desarrollo-software",
    titular: "Instructora de desarrollo móvil multiplataforma",
    resumen: "Forma a equipos en apps nativas con Kotlin y Swift.",
    ubicacion: "Málaga, España",
    disponibilidad: Disponibilidad.NO_DISPONIBLE,
    habilidades: [
      { codigo: "kotlin", nivel: NivelHabilidad.EXPERTO },
      { codigo: "swift", nivel: NivelHabilidad.AVANZADO },
      { codigo: "testing-automatizado", nivel: NivelHabilidad.INTERMEDIO },
    ],
  },
  // Datos e IA
  {
    clave: "ivan",
    nombre: "Iván Cabrera Luque",
    email: "ivan.cabrera@correo-demo.test",
    sector: "datos-ia",
    titular: "Instructor de ciencia de datos y machine learning",
    resumen: "Enseña machine learning aplicado a casos reales de negocio.",
    ubicacion: "Madrid, España",
    disponibilidad: Disponibilidad.DISPONIBLE,
    habilidades: [
      { codigo: "python", nivel: NivelHabilidad.EXPERTO },
      { codigo: "machine-learning", nivel: NivelHabilidad.EXPERTO },
      { codigo: "sql", nivel: NivelHabilidad.AVANZADO },
    ],
  },
  {
    clave: "noa",
    nombre: "Noa Villalba Serra",
    email: "noa.villalba@correo-demo.test",
    sector: "datos-ia",
    titular: "Creadora de contenido de MLOps",
    resumen: "Autora de cursos sobre poner modelos de IA en producción.",
    ubicacion: "Palma de Mallorca, España",
    disponibilidad: Disponibilidad.DISPONIBLE,
    habilidades: [
      { codigo: "mlops", nivel: NivelHabilidad.EXPERTO },
      { codigo: "python", nivel: NivelHabilidad.AVANZADO },
      { codigo: "deep-learning", nivel: NivelHabilidad.INTERMEDIO },
    ],
  },
  {
    clave: "adrian",
    nombre: "Adrián Font Rosselló",
    email: "adrian.font@correo-demo.test",
    foto: "/seed/adrian-font.png",
    sector: "datos-ia",
    titular: "Instructor de ingeniería de datos y BI",
    resumen: "Forma equipos en modelado de datos y cuadros de mando.",
    ubicacion: "Alicante, España",
    disponibilidad: Disponibilidad.DISPONIBLE,
    habilidades: [
      { codigo: "sql", nivel: NivelHabilidad.EXPERTO },
      { codigo: "powerbi", nivel: NivelHabilidad.AVANZADO },
      { codigo: "python", nivel: NivelHabilidad.INTERMEDIO },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────
// Certificaciones (algunas, no todos los profesionales tienen).
// ─────────────────────────────────────────────────────────────────────────

const CERTIFICACIONES = [
  {
    id: "cert-lucia-oscp",
    profesional: "lucia",
    nombre: "OSCP - Offensive Security Certified Professional",
    emisor: "Offensive Security",
    fechaObtencion: new Date("2023-05-10"),
  },
  {
    id: "cert-mateo-ceh",
    profesional: "mateo",
    nombre: "CEH - Certified Ethical Hacker",
    emisor: "EC-Council",
    fechaObtencion: new Date("2022-09-01"),
  },
  {
    id: "cert-diego-cka",
    profesional: "diego",
    nombre: "CKA - Certified Kubernetes Administrator",
    emisor: "CNCF",
    fechaObtencion: new Date("2024-02-15"),
  },
  {
    id: "cert-paula-terraform",
    profesional: "paula",
    nombre: "HashiCorp Certified: Terraform Associate",
    emisor: "HashiCorp",
    fechaObtencion: new Date("2023-11-20"),
  },
  {
    id: "cert-ivan-tf",
    profesional: "ivan",
    nombre: "TensorFlow Developer Certificate",
    emisor: "Google",
    fechaObtencion: new Date("2023-07-05"),
  },
] as const;

// ─────────────────────────────────────────────────────────────────────────
// Cursos del catálogo de cada empresa, con quién los imparte y/o crea.
// ─────────────────────────────────────────────────────────────────────────

const CURSOS = [
  {
    id: "curso-nebulasec-pentesting-web",
    empresa: "nebulasec",
    titulo: "Pentesting Web Avanzado",
    descripcion: "Explotación de vulnerabilidades web en entornos controlados.",
    sector: "ciberseguridad",
    modalidad: Modalidad.ONLINE,
    profesionales: [
      { profesional: "lucia", roles: [RolCurso.IMPARTIDO, RolCurso.CREADO] },
      { profesional: "marina", roles: [RolCurso.CREADO] },
    ],
  },
  {
    id: "curso-nebulasec-respuesta-incidentes",
    empresa: "nebulasec",
    titulo: "Fundamentos de Respuesta a Incidentes",
    descripcion: "Detección, contención y erradicación de incidentes de seguridad.",
    sector: "ciberseguridad",
    modalidad: Modalidad.BOOTCAMP,
    profesionales: [{ profesional: "mateo", roles: [RolCurso.IMPARTIDO] }],
  },
  {
    id: "curso-cloudforge-kubernetes",
    empresa: "cloudforge",
    titulo: "Kubernetes en Producción",
    descripcion: "De cero a desplegar clústeres listos para producción.",
    sector: "cloud-devops",
    modalidad: Modalidad.ONLINE,
    profesionales: [{ profesional: "diego", roles: [RolCurso.IMPARTIDO, RolCurso.CREADO] }],
  },
  {
    id: "curso-cloudforge-terraform",
    empresa: "cloudforge",
    titulo: "Terraform de Cero a Experto",
    descripcion: "Infraestructura como código aplicada a proyectos reales.",
    sector: "cloud-devops",
    modalidad: Modalidad.PRESENCIAL,
    profesionales: [{ profesional: "paula", roles: [RolCurso.IMPARTIDO, RolCurso.CREADO] }],
  },
  {
    id: "curso-codecrafters-react-node",
    empresa: "codecrafters",
    titulo: "React y Node.js desde Cero",
    descripcion: "Desarrollo full-stack con JavaScript moderno.",
    sector: "desarrollo-software",
    modalidad: Modalidad.ONLINE,
    profesionales: [{ profesional: "elena", roles: [RolCurso.IMPARTIDO, RolCurso.CREADO] }],
  },
  {
    id: "curso-codecrafters-spring",
    empresa: "codecrafters",
    titulo: "Backend con Spring Boot",
    descripcion: "APIs robustas con Java y el ecosistema Spring.",
    sector: "desarrollo-software",
    modalidad: Modalidad.BOOTCAMP,
    profesionales: [{ profesional: "hugo", roles: [RolCurso.IMPARTIDO, RolCurso.CREADO] }],
  },
  {
    id: "curso-datamind-ml",
    empresa: "datamind",
    titulo: "Machine Learning Aplicado",
    descripcion: "Modelos predictivos aplicados a casos de negocio.",
    sector: "datos-ia",
    modalidad: Modalidad.ONLINE,
    profesionales: [{ profesional: "ivan", roles: [RolCurso.IMPARTIDO, RolCurso.CREADO] }],
  },
  {
    id: "curso-datamind-mlops",
    empresa: "datamind",
    titulo: "MLOps en la Práctica",
    descripcion: "Cómo llevar modelos de IA a producción de forma fiable.",
    sector: "datos-ia",
    modalidad: Modalidad.PRESENCIAL,
    profesionales: [{ profesional: "noa", roles: [RolCurso.IMPARTIDO, RolCurso.CREADO] }],
  },
] as const;

// ─────────────────────────────────────────────────────────────────────────
// Búsquedas publicadas por las empresas, con sus habilidades requeridas.
// ─────────────────────────────────────────────────────────────────────────

const BUSQUEDAS = [
  {
    id: "busqueda-nebulasec-pentesting",
    empresa: "nebulasec",
    titulo: "Instructor/a de Pentesting Web",
    descripcion: "Buscamos formador/a para impartir nuestro curso de pentesting web a grupos reducidos.",
    sector: "ciberseguridad",
    modalidad: Modalidad.ONLINE,
    habilidades: ["pentesting-web", "hacking-etico", "linux"],
  },
  {
    id: "busqueda-cloudforge-k8s-terraform",
    empresa: "cloudforge",
    titulo: "Formador/a de Kubernetes y Terraform",
    descripcion: "Necesitamos a alguien con experiencia real en producción para un bootcamp intensivo.",
    sector: "cloud-devops",
    modalidad: Modalidad.ONLINE,
    habilidades: ["kubernetes", "terraform", "docker"],
  },
  {
    id: "busqueda-codecrafters-react-node",
    empresa: "codecrafters",
    titulo: "Creador/a de contenido de React y Node.js",
    descripcion: "Buscamos autor/a para renovar nuestro curso full-stack con las últimas versiones.",
    sector: "desarrollo-software",
    modalidad: Modalidad.ONLINE,
    habilidades: ["react", "nodejs", "typescript"],
  },
  {
    id: "busqueda-datamind-ml",
    empresa: "datamind",
    titulo: "Instructor/a de Machine Learning",
    descripcion: "Buscamos formador/a para nuestro programa de machine learning aplicado.",
    sector: "datos-ia",
    modalidad: Modalidad.ONLINE,
    habilidades: ["python", "machine-learning", "sql"],
  },
  {
    id: "busqueda-nebulasec-respuesta-incidentes",
    empresa: "nebulasec",
    titulo: "Analista para el curso de Respuesta a Incidentes",
    descripcion: "Buscamos analista con experiencia real en SOC para reforzar el bootcamp.",
    sector: "ciberseguridad",
    modalidad: Modalidad.BOOTCAMP,
    habilidades: ["respuesta-incidentes", "analisis-malware"],
  },
] as const;

// ─────────────────────────────────────────────────────────────────────────
// Postulaciones de profesionales a búsquedas.
// ─────────────────────────────────────────────────────────────────────────

const POSTULACIONES = [
  { id: "post-lucia-pentesting", busqueda: "busqueda-nebulasec-pentesting", profesional: "lucia", estado: EstadoPostulacion.ENVIADA },
  { id: "post-marina-pentesting", busqueda: "busqueda-nebulasec-pentesting", profesional: "marina", estado: EstadoPostulacion.ENVIADA },
  { id: "post-mateo-respuesta", busqueda: "busqueda-nebulasec-respuesta-incidentes", profesional: "mateo", estado: EstadoPostulacion.ENVIADA },
  { id: "post-diego-k8s", busqueda: "busqueda-cloudforge-k8s-terraform", profesional: "diego", estado: EstadoPostulacion.ENVIADA },
  { id: "post-paula-k8s", busqueda: "busqueda-cloudforge-k8s-terraform", profesional: "paula", estado: EstadoPostulacion.ACEPTADA },
  { id: "post-elena-react", busqueda: "busqueda-codecrafters-react-node", profesional: "elena", estado: EstadoPostulacion.ENVIADA },
  { id: "post-hugo-react", busqueda: "busqueda-codecrafters-react-node", profesional: "hugo", estado: EstadoPostulacion.RECHAZADA },
  { id: "post-ivan-ml", busqueda: "busqueda-datamind-ml", profesional: "ivan", estado: EstadoPostulacion.ACEPTADA },
  { id: "post-noa-ml", busqueda: "busqueda-datamind-ml", profesional: "noa", estado: EstadoPostulacion.ENVIADA },
] as const;

// ─────────────────────────────────────────────────────────────────────────
// Conexiones mutuas entre profesionales.
// ─────────────────────────────────────────────────────────────────────────

const CONEXIONES = [
  { solicitante: "lucia", receptor: "mateo", estado: EstadoConexion.ACEPTADA },
  { solicitante: "lucia", receptor: "marina", estado: EstadoConexion.ACEPTADA },
  { solicitante: "diego", receptor: "paula", estado: EstadoConexion.ACEPTADA },
  { solicitante: "diego", receptor: "ruben", estado: EstadoConexion.PENDIENTE },
  { solicitante: "elena", receptor: "hugo", estado: EstadoConexion.ACEPTADA },
  { solicitante: "elena", receptor: "carla", estado: EstadoConexion.PENDIENTE },
  { solicitante: "ivan", receptor: "noa", estado: EstadoConexion.ACEPTADA },
  { solicitante: "noa", receptor: "adrian", estado: EstadoConexion.PENDIENTE },
] as const;

// ─────────────────────────────────────────────────────────────────────────
// Seguimientos: profesional → empresa, y empresa → empresa (este último,
// recortable según docs/producto.md, pero el esquema ya lo soporta).
// ─────────────────────────────────────────────────────────────────────────

const SEGUIMIENTOS_EMPRESA = [
  { profesional: "lucia", empresa: "nebulasec" },
  { profesional: "mateo", empresa: "nebulasec" },
  { profesional: "marina", empresa: "nebulasec" },
  { profesional: "lucia", empresa: "cloudforge" },
  { profesional: "diego", empresa: "cloudforge" },
  { profesional: "paula", empresa: "cloudforge" },
  { profesional: "ruben", empresa: "cloudforge" },
  { profesional: "elena", empresa: "codecrafters" },
  { profesional: "hugo", empresa: "codecrafters" },
  { profesional: "carla", empresa: "codecrafters" },
  { profesional: "ivan", empresa: "datamind" },
  { profesional: "noa", empresa: "datamind" },
  { profesional: "adrian", empresa: "datamind" },
] as const;

const SEGUIMIENTOS_ENTRE_EMPRESAS = [
  { seguidora: "cloudforge", seguida: "nebulasec" },
  { seguidora: "datamind", seguida: "cloudforge" },
] as const;

// ─────────────────────────────────────────────────────────────────────────
// Alianzas entre empresas.
// ─────────────────────────────────────────────────────────────────────────

const ALIANZAS = [
  { empresaA: "nebulasec", empresaB: "cloudforge", propuestaPor: "nebulasec", estado: EstadoAlianza.ACEPTADA },
  { empresaA: "codecrafters", empresaB: "datamind", propuestaPor: "datamind", estado: EstadoAlianza.PENDIENTE },
] as const;

// ─────────────────────────────────────────────────────────────────────────
// Publicaciones del feed: 4 tipos, 20 en total.
// ─────────────────────────────────────────────────────────────────────────

type DatosPublicacion = {
  id: string;
  autor: { tipo: "empresa" | "profesional"; clave: string };
  tipo: TipoPublicacion;
  sector: string;
  contenido: string;
  cursoId?: string;
  busquedaId?: string;
  certificacionId?: string;
};

const PUBLICACIONES: DatosPublicacion[] = [
  // Texto e imagen (6)
  {
    id: "pub-lucia-laboratorio",
    autor: { tipo: "profesional", clave: "lucia" },
    tipo: TipoPublicacion.TEXTO_IMAGEN,
    sector: "ciberseguridad",
    contenido:
      "Esta semana en el laboratorio: cadena de explotación completa en una app web con autenticación rota. Apuntad bien la validación de sesión.",
  },
  {
    id: "pub-nebulasec-plazas",
    autor: { tipo: "empresa", clave: "nebulasec" },
    tipo: TipoPublicacion.TEXTO_IMAGEN,
    sector: "ciberseguridad",
    contenido: "Abrimos nuevas plazas para el bootcamp de respuesta a incidentes de enero. Plazas limitadas.",
  },
  {
    id: "pub-diego-migracion",
    autor: { tipo: "profesional", clave: "diego" },
    tipo: TipoPublicacion.TEXTO_IMAGEN,
    sector: "cloud-devops",
    contenido:
      "Migrar 200 microservicios a Kubernetes sin downtime: la clave estuvo en configurar bien los readiness probes.",
  },
  {
    id: "pub-elena-server-components",
    autor: { tipo: "profesional", clave: "elena" },
    tipo: TipoPublicacion.TEXTO_IMAGEN,
    sector: "desarrollo-software",
    contenido: "Server Components en React: menos JavaScript en el cliente, más rendimiento. Lo contamos en el próximo curso.",
  },
  {
    id: "pub-ivan-overfitting",
    autor: { tipo: "profesional", clave: "ivan" },
    tipo: TipoPublicacion.TEXTO_IMAGEN,
    sector: "datos-ia",
    contenido: "Un modelo no es bueno por ser complejo, es bueno por generalizar bien. Hoy hablamos de overfitting con ejemplos reales.",
  },
  {
    id: "pub-cloudforge-aniversario",
    autor: { tipo: "empresa", clave: "cloudforge" },
    tipo: TipoPublicacion.TEXTO_IMAGEN,
    sector: "cloud-devops",
    contenido: "CloudForge Training cumple 3 años formando equipos DevOps en toda España. Gracias a los más de 500 alumnos.",
  },
  // Novedades de curso (5)
  {
    id: "pub-curso-pentesting-web",
    autor: { tipo: "empresa", clave: "nebulasec" },
    tipo: TipoPublicacion.CURSO_NUEVO,
    sector: "ciberseguridad",
    contenido: "Nuevo curso: Pentesting Web Avanzado, con Lucía Fernández como instructora.",
    cursoId: "curso-nebulasec-pentesting-web",
  },
  {
    id: "pub-curso-respuesta-incidentes",
    autor: { tipo: "empresa", clave: "nebulasec" },
    tipo: TipoPublicacion.CURSO_NUEVO,
    sector: "ciberseguridad",
    contenido: "Nuevo bootcamp: Fundamentos de Respuesta a Incidentes, con Mateo Herrera.",
    cursoId: "curso-nebulasec-respuesta-incidentes",
  },
  {
    id: "pub-curso-kubernetes",
    autor: { tipo: "empresa", clave: "cloudforge" },
    tipo: TipoPublicacion.CURSO_NUEVO,
    sector: "cloud-devops",
    contenido: "Nuevo curso: Kubernetes en Producción, con Diego Salazar.",
    cursoId: "curso-cloudforge-kubernetes",
  },
  {
    id: "pub-curso-react-node",
    autor: { tipo: "empresa", clave: "codecrafters" },
    tipo: TipoPublicacion.CURSO_NUEVO,
    sector: "desarrollo-software",
    contenido: "Nuevo curso: React y Node.js desde Cero, con Elena Marín.",
    cursoId: "curso-codecrafters-react-node",
  },
  {
    id: "pub-curso-ml",
    autor: { tipo: "empresa", clave: "datamind" },
    tipo: TipoPublicacion.CURSO_NUEVO,
    sector: "datos-ia",
    contenido: "Nuevo curso: Machine Learning Aplicado, con Iván Cabrera.",
    cursoId: "curso-datamind-ml",
  },
  // Búsquedas publicadas (5)
  {
    id: "pub-busqueda-pentesting",
    autor: { tipo: "empresa", clave: "nebulasec" },
    tipo: TipoPublicacion.BUSQUEDA_PUBLICADA,
    sector: "ciberseguridad",
    contenido: "Buscamos instructor/a de Pentesting Web. ¿Encajas? Mira la búsqueda publicada.",
    busquedaId: "busqueda-nebulasec-pentesting",
  },
  {
    id: "pub-busqueda-k8s-terraform",
    autor: { tipo: "empresa", clave: "cloudforge" },
    tipo: TipoPublicacion.BUSQUEDA_PUBLICADA,
    sector: "cloud-devops",
    contenido: "Buscamos formador/a de Kubernetes y Terraform para un bootcamp intensivo.",
    busquedaId: "busqueda-cloudforge-k8s-terraform",
  },
  {
    id: "pub-busqueda-react-node",
    autor: { tipo: "empresa", clave: "codecrafters" },
    tipo: TipoPublicacion.BUSQUEDA_PUBLICADA,
    sector: "desarrollo-software",
    contenido: "Buscamos creador/a de contenido de React y Node.js para renovar nuestro curso full-stack.",
    busquedaId: "busqueda-codecrafters-react-node",
  },
  {
    id: "pub-busqueda-ml",
    autor: { tipo: "empresa", clave: "datamind" },
    tipo: TipoPublicacion.BUSQUEDA_PUBLICADA,
    sector: "datos-ia",
    contenido: "Buscamos instructor/a de Machine Learning para nuestro programa aplicado.",
    busquedaId: "busqueda-datamind-ml",
  },
  {
    id: "pub-busqueda-respuesta-incidentes",
    autor: { tipo: "empresa", clave: "nebulasec" },
    tipo: TipoPublicacion.BUSQUEDA_PUBLICADA,
    sector: "ciberseguridad",
    contenido: "Buscamos analista para reforzar el curso de Respuesta a Incidentes.",
    busquedaId: "busqueda-nebulasec-respuesta-incidentes",
  },
  // Logros y certificaciones (4)
  {
    id: "pub-logro-lucia-oscp",
    autor: { tipo: "profesional", clave: "lucia" },
    tipo: TipoPublicacion.LOGRO_CERTIFICACION,
    sector: "ciberseguridad",
    contenido: "Acabo de certificarme como OSCP. Meses de laboratorios y mucho café.",
    certificacionId: "cert-lucia-oscp",
  },
  {
    id: "pub-logro-mateo-ceh",
    autor: { tipo: "profesional", clave: "mateo" },
    tipo: TipoPublicacion.LOGRO_CERTIFICACION,
    sector: "ciberseguridad",
    contenido: "Nueva certificación: CEH. Un paso más en ciberinteligencia.",
    certificacionId: "cert-mateo-ceh",
  },
  {
    id: "pub-logro-diego-cka",
    autor: { tipo: "profesional", clave: "diego" },
    tipo: TipoPublicacion.LOGRO_CERTIFICACION,
    sector: "cloud-devops",
    contenido: "Certificado como CKA (Certified Kubernetes Administrator). ¡A seguir formando equipos!",
    certificacionId: "cert-diego-cka",
  },
  {
    id: "pub-logro-paula-terraform",
    autor: { tipo: "profesional", clave: "paula" },
    tipo: TipoPublicacion.LOGRO_CERTIFICACION,
    sector: "cloud-devops",
    contenido: "Terraform Associate conseguido. Ya puedo decir que la infraestructura como código no tiene secretos.",
    certificacionId: "cert-paula-terraform",
  },
];

// ─────────────────────────────────────────────────────────────────────────
// Me gusta y comentarios (algunos, para que el feed no se vea vacío).
// ─────────────────────────────────────────────────────────────────────────

const ME_GUSTA: { publicacion: string; usuario: string }[] = [
  { publicacion: "pub-lucia-laboratorio", usuario: "mateo" },
  { publicacion: "pub-lucia-laboratorio", usuario: "marina" },
  { publicacion: "pub-diego-migracion", usuario: "paula" },
  { publicacion: "pub-diego-migracion", usuario: "ruben" },
  { publicacion: "pub-elena-server-components", usuario: "hugo" },
  { publicacion: "pub-ivan-overfitting", usuario: "noa" },
  { publicacion: "pub-logro-lucia-oscp", usuario: "mateo" },
  { publicacion: "pub-logro-lucia-oscp", usuario: "nebulasec" },
  { publicacion: "pub-busqueda-pentesting", usuario: "marina" },
  { publicacion: "pub-curso-kubernetes", usuario: "ruben" },
];

const COMENTARIOS: { id: string; publicacion: string; usuario: string; contenido: string }[] = [
  { id: "com-1", publicacion: "pub-lucia-laboratorio", usuario: "mateo", contenido: "Muy buena explicación, ¿compartes el writeup completo?" },
  { id: "com-2", publicacion: "pub-diego-migracion", usuario: "paula", contenido: "Los readiness probes son la parte que más se infravalora, totalmente de acuerdo." },
  { id: "com-3", publicacion: "pub-logro-lucia-oscp", usuario: "marina", contenido: "¡Enhorabuena! Te lo has ganado a pulso." },
  { id: "com-4", publicacion: "pub-busqueda-pentesting", usuario: "marina", contenido: "Me interesa, ¿aceptáis candidatas sin disponibilidad inmediata?" },
  { id: "com-5", publicacion: "pub-curso-ml", usuario: "noa", contenido: "¡Qué ganas de ver el temario completo!" },
];

// ─────────────────────────────────────────────────────────────────────────
// Conversaciones y mensajes de ejemplo (cubren los distintos casos del
// límite mensual: empresa a desconocido, ya conectados, ya postulado).
// ─────────────────────────────────────────────────────────────────────────

type DatosConversacion = {
  id: string;
  participantes: { tipo: "empresa" | "profesional"; clave: string }[];
  iniciadaPor: { tipo: "empresa" | "profesional"; clave: string };
  iniciadaPorEmpresa?: string;
  cuentaParaLimite: boolean;
  mensajes: { autor: { tipo: "empresa" | "profesional"; clave: string }; contenido: string }[];
};

const CONVERSACIONES: DatosConversacion[] = [
  {
    id: "conv-nebulasec-lucia",
    participantes: [
      { tipo: "empresa", clave: "nebulasec" },
      { tipo: "profesional", clave: "lucia" },
    ],
    iniciadaPor: { tipo: "empresa", clave: "nebulasec" },
    iniciadaPorEmpresa: "nebulasec",
    cuentaParaLimite: true,
    mensajes: [
      {
        autor: { tipo: "empresa", clave: "nebulasec" },
        contenido: "Hola Lucía, vimos tu perfil y tu experiencia en pentesting web. ¿Tendrías disponibilidad para impartir un curso con nosotros?",
      },
      {
        autor: { tipo: "profesional", clave: "lucia" },
        contenido: "¡Hola! Sí, estoy disponible. Cuéntame más detalles del formato.",
      },
    ],
  },
  {
    id: "conv-lucia-mateo",
    participantes: [
      { tipo: "profesional", clave: "lucia" },
      { tipo: "profesional", clave: "mateo" },
    ],
    iniciadaPor: { tipo: "profesional", clave: "lucia" },
    cuentaParaLimite: false,
    mensajes: [
      { autor: { tipo: "profesional", clave: "lucia" }, contenido: "¿Te apuntas al CTF del sábado?" },
      { autor: { tipo: "profesional", clave: "mateo" }, contenido: "¡Claro! Llevo tiempo queriendo practicar forense." },
    ],
  },
  {
    id: "conv-datamind-ivan",
    participantes: [
      { tipo: "empresa", clave: "datamind" },
      { tipo: "profesional", clave: "ivan" },
    ],
    iniciadaPor: { tipo: "empresa", clave: "datamind" },
    iniciadaPorEmpresa: "datamind",
    // No cuenta: Iván ya se había postulado a la búsqueda de esta empresa.
    cuentaParaLimite: false,
    mensajes: [
      {
        autor: { tipo: "empresa", clave: "datamind" },
        contenido: "Hola Iván, hemos visto tu postulación a la búsqueda de Machine Learning. ¿Podemos agendar una entrevista?",
      },
      { autor: { tipo: "profesional", clave: "ivan" }, contenido: "Perfecto, dime qué días tienes libres." },
    ],
  },
  {
    id: "conv-cloudforge-ruben",
    participantes: [
      { tipo: "empresa", clave: "cloudforge" },
      { tipo: "profesional", clave: "ruben" },
    ],
    iniciadaPor: { tipo: "empresa", clave: "cloudforge" },
    iniciadaPorEmpresa: "cloudforge",
    cuentaParaLimite: true,
    mensajes: [
      {
        autor: { tipo: "empresa", clave: "cloudforge" },
        contenido: "Hola Rubén, buscamos arquitectos cloud para sesiones puntuales de formación en AWS multi-cuenta. ¿Te interesaría?",
      },
      { autor: { tipo: "profesional", clave: "ruben" }, contenido: "Suena interesante, ¿es presencial u online?" },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────
// Visitas de perfil (para que "quién ha visto tu perfil" no esté vacío).
// ─────────────────────────────────────────────────────────────────────────

const VISITAS_PERFIL: { id: string; visitante: { tipo: "empresa" | "profesional"; clave: string }; perfilProfesional?: string; empresa?: string }[] = [
  { id: "visita-1", visitante: { tipo: "profesional", clave: "mateo" }, perfilProfesional: "lucia" },
  { id: "visita-2", visitante: { tipo: "empresa", clave: "nebulasec" }, perfilProfesional: "lucia" },
  { id: "visita-3", visitante: { tipo: "empresa", clave: "cloudforge" }, perfilProfesional: "lucia" },
  { id: "visita-4", visitante: { tipo: "profesional", clave: "marina" }, perfilProfesional: "lucia" },
  { id: "visita-5", visitante: { tipo: "empresa", clave: "datamind" }, perfilProfesional: "lucia" },
  { id: "visita-6", visitante: { tipo: "profesional", clave: "diego" }, perfilProfesional: "ruben" },
  { id: "visita-7", visitante: { tipo: "profesional", clave: "elena" }, perfilProfesional: "hugo" },
  { id: "visita-8", visitante: { tipo: "profesional", clave: "lucia" }, empresa: "nebulasec" },
  { id: "visita-9", visitante: { tipo: "profesional", clave: "ivan" }, empresa: "datamind" },
  { id: "visita-10", visitante: { tipo: "profesional", clave: "noa" }, perfilProfesional: "ivan" },
];

// ─────────────────────────────────────────────────────────────────────────
// Utilidades
// ─────────────────────────────────────────────────────────────────────────

/** Crea la cuenta si no existe (vía Better Auth) y devuelve el usuario de Prisma. */
async function obtenerOcrearUsuario(opts: {
  nombre: string;
  email: string;
  tipoCuenta: "PROFESIONAL" | "EMPRESA";
  plan?: "GRATUITO" | "PREMIUM";
  emailVerified?: boolean;
}) {
  const existente = await db.user.findUnique({ where: { email: opts.email } });

  if (!existente) {
    await auth.api.signUpEmail({
      body: {
        name: opts.nombre,
        email: opts.email,
        password: PASSWORD_DEMO,
        tipoCuenta: opts.tipoCuenta,
      },
    });
  }

  return db.user.update({
    where: { email: opts.email },
    data: {
      emailVerified: opts.emailVerified ?? true,
      plan: opts.plan ?? "GRATUITO",
    },
  });
}

/** Par ordenado estable para las claves únicas no dirigidas (conexiones, alianzas). */
function parOrdenado(idA: string, idB: string): string {
  return [idA, idB].sort().join("_");
}

// ─────────────────────────────────────────────────────────────────────────
// main
// ─────────────────────────────────────────────────────────────────────────

async function main() {
  // Estas cuentas tienen una contraseña conocida y escrita en el README, y varias
  // están marcadas como verificadas o premium sin haber pasado ninguna comprobación.
  // Son solo para el ordenador de desarrollo: nunca deben llegar a producción.
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "El seed no se ejecuta en producción: crea cuentas de prueba con contraseña conocida. " +
        "Ver docs/decisiones-tecnicas.md, apartado de datos iniciales.",
    );
  }

  // 1. Sectores
  for (const sector of SECTORES) {
    await db.sector.upsert({
      where: { codigo: sector.codigo },
      update: { nombre: sector.nombre, color: sector.color },
      create: sector,
    });
  }
  const sectorIdPorCodigo = new Map(
    (await db.sector.findMany()).map((s) => [s.codigo, s.id]),
  );
  console.log(`Sectores: ${SECTORES.length}`);

  // 2. Habilidades + relación con sectores
  for (const h of HABILIDADES) {
    await db.habilidad.upsert({
      where: { codigo: h.codigo },
      update: { nombre: h.nombre },
      create: { codigo: h.codigo, nombre: h.nombre },
    });
  }
  const habilidadIdPorCodigo = new Map(
    (await db.habilidad.findMany()).map((h) => [h.codigo, h.id]),
  );
  for (const h of HABILIDADES) {
    for (const codigoSector of h.sectores) {
      const habilidadId = habilidadIdPorCodigo.get(h.codigo)!;
      const sectorId = sectorIdPorCodigo.get(codigoSector)!;
      await db.habilidadSector.upsert({
        where: { habilidadId_sectorId: { habilidadId, sectorId } },
        update: {},
        create: { habilidadId, sectorId },
      });
    }
  }
  console.log(`Habilidades: ${HABILIDADES.length}`);

  // 3. Empresas (cuenta + perfil de empresa + sectores)
  const empresaIdPorClave = new Map<string, string>();
  for (const e of EMPRESAS) {
    const usuario = await obtenerOcrearUsuario({
      nombre: e.nombre,
      email: e.email,
      tipoCuenta: "EMPRESA",
      plan: e.plan,
    });
    const empresa = await db.empresa.upsert({
      where: { userId: usuario.id },
      update: {
        nombre: e.nombre,
        descripcion: e.descripcion,
        web: e.web,
        logo: e.logo,
        verificada: e.verificada,
        dominioVerificado: e.dominioVerificado,
      },
      create: {
        userId: usuario.id,
        nombre: e.nombre,
        descripcion: e.descripcion,
        web: e.web,
        logo: e.logo,
        verificada: e.verificada,
        dominioVerificado: e.dominioVerificado,
      },
    });
    empresaIdPorClave.set(e.clave, empresa.id);

    for (const codigoSector of e.sectores) {
      const sectorId = sectorIdPorCodigo.get(codigoSector)!;
      await db.empresaSector.upsert({
        where: { empresaId_sectorId: { empresaId: empresa.id, sectorId } },
        update: {},
        create: { empresaId: empresa.id, sectorId },
      });
    }
  }
  console.log(`Empresas: ${EMPRESAS.length}`);

  // 4. Profesionales (cuenta + perfil profesional + habilidades)
  const perfilIdPorClave = new Map<string, string>();
  const usuarioIdPorClave = new Map<string, string>();
  for (const p of PROFESIONALES) {
    const usuario = await obtenerOcrearUsuario({
      nombre: p.nombre,
      email: p.email,
      tipoCuenta: "PROFESIONAL",
    });
    usuarioIdPorClave.set(p.clave, usuario.id);

    const perfil = await db.perfilProfesional.upsert({
      where: { userId: usuario.id },
      update: {
        titular: p.titular,
        resumen: p.resumen,
        sectorId: sectorIdPorCodigo.get(p.sector)!,
        ubicacion: p.ubicacion,
        foto: p.foto ?? null,
        disponibilidad: p.disponibilidad,
      },
      create: {
        userId: usuario.id,
        titular: p.titular,
        resumen: p.resumen,
        sectorId: sectorIdPorCodigo.get(p.sector)!,
        ubicacion: p.ubicacion,
        foto: p.foto ?? null,
        disponibilidad: p.disponibilidad,
      },
    });
    perfilIdPorClave.set(p.clave, perfil.id);

    for (const hab of p.habilidades) {
      const habilidadId = habilidadIdPorCodigo.get(hab.codigo)!;
      await db.habilidadProfesional.upsert({
        where: { perfilProfesionalId_habilidadId: { perfilProfesionalId: perfil.id, habilidadId } },
        update: { nivel: hab.nivel },
        create: { perfilProfesionalId: perfil.id, habilidadId, nivel: hab.nivel },
      });
    }
  }
  console.log(`Profesionales: ${PROFESIONALES.length}`);

  // 5. Certificaciones
  for (const c of CERTIFICACIONES) {
    await db.certificacion.upsert({
      where: { id: c.id },
      update: { nombre: c.nombre, emisor: c.emisor, fechaObtencion: c.fechaObtencion },
      create: {
        id: c.id,
        perfilProfesionalId: perfilIdPorClave.get(c.profesional)!,
        nombre: c.nombre,
        emisor: c.emisor,
        fechaObtencion: c.fechaObtencion,
      },
    });
  }
  console.log(`Certificaciones: ${CERTIFICACIONES.length}`);

  // 6. Cursos + profesionales que los imparten/crean
  for (const c of CURSOS) {
    await db.curso.upsert({
      where: { id: c.id },
      update: {
        titulo: c.titulo,
        descripcion: c.descripcion,
        sectorId: sectorIdPorCodigo.get(c.sector)!,
        modalidad: c.modalidad,
      },
      create: {
        id: c.id,
        empresaId: empresaIdPorClave.get(c.empresa)!,
        titulo: c.titulo,
        descripcion: c.descripcion,
        sectorId: sectorIdPorCodigo.get(c.sector)!,
        modalidad: c.modalidad,
      },
    });
    for (const rel of c.profesionales) {
      const perfilProfesionalId = perfilIdPorClave.get(rel.profesional)!;
      await db.cursoProfesional.upsert({
        where: { cursoId_perfilProfesionalId: { cursoId: c.id, perfilProfesionalId } },
        update: { roles: [...rel.roles] },
        create: { cursoId: c.id, perfilProfesionalId, roles: [...rel.roles] },
      });
    }
  }
  console.log(`Cursos: ${CURSOS.length}`);

  // 7. Búsquedas publicadas + habilidades requeridas
  const busquedaIdPorClave = new Map<string, string>();
  for (const b of BUSQUEDAS) {
    const busqueda = await db.busqueda.upsert({
      where: { id: b.id },
      update: {
        titulo: b.titulo,
        descripcion: b.descripcion,
        sectorId: sectorIdPorCodigo.get(b.sector)!,
        modalidad: b.modalidad,
      },
      create: {
        id: b.id,
        empresaId: empresaIdPorClave.get(b.empresa)!,
        titulo: b.titulo,
        descripcion: b.descripcion,
        sectorId: sectorIdPorCodigo.get(b.sector)!,
        modalidad: b.modalidad,
        estado: EstadoBusqueda.ABIERTA,
      },
    });
    busquedaIdPorClave.set(b.id, busqueda.id);

    for (const codigoHabilidad of b.habilidades) {
      const habilidadId = habilidadIdPorCodigo.get(codigoHabilidad)!;
      await db.busquedaHabilidad.upsert({
        where: { busquedaId_habilidadId: { busquedaId: busqueda.id, habilidadId } },
        update: {},
        create: { busquedaId: busqueda.id, habilidadId },
      });
    }
  }
  console.log(`Búsquedas publicadas: ${BUSQUEDAS.length}`);

  // 8. Postulaciones
  for (const p of POSTULACIONES) {
    const busquedaId = busquedaIdPorClave.get(p.busqueda)!;
    const perfilProfesionalId = perfilIdPorClave.get(p.profesional)!;
    await db.postulacion.upsert({
      where: { busquedaId_perfilProfesionalId: { busquedaId, perfilProfesionalId } },
      update: { estado: p.estado },
      create: { id: p.id, busquedaId, perfilProfesionalId, estado: p.estado },
    });
  }
  console.log(`Postulaciones: ${POSTULACIONES.length}`);

  // 9. Conexiones
  for (const c of CONEXIONES) {
    const solicitanteId = perfilIdPorClave.get(c.solicitante)!;
    const receptorId = perfilIdPorClave.get(c.receptor)!;
    await db.conexion.upsert({
      where: { parOrdenado: parOrdenado(solicitanteId, receptorId) },
      update: { estado: c.estado },
      create: { solicitanteId, receptorId, estado: c.estado, parOrdenado: parOrdenado(solicitanteId, receptorId) },
    });
  }
  console.log(`Conexiones: ${CONEXIONES.length}`);

  // 10. Seguimientos (profesional → empresa, empresa → empresa)
  for (const s of SEGUIMIENTOS_EMPRESA) {
    const profesionalId = perfilIdPorClave.get(s.profesional)!;
    const empresaId = empresaIdPorClave.get(s.empresa)!;
    await db.seguimientoEmpresa.upsert({
      where: { profesionalId_empresaId: { profesionalId, empresaId } },
      update: {},
      create: { profesionalId, empresaId },
    });
  }
  for (const s of SEGUIMIENTOS_ENTRE_EMPRESAS) {
    const seguidoraId = empresaIdPorClave.get(s.seguidora)!;
    const seguidaId = empresaIdPorClave.get(s.seguida)!;
    await db.seguimientoEntreEmpresas.upsert({
      where: { seguidoraId_seguidaId: { seguidoraId, seguidaId } },
      update: {},
      create: { seguidoraId, seguidaId },
    });
  }
  console.log(`Seguimientos: ${SEGUIMIENTOS_EMPRESA.length} profesional→empresa, ${SEGUIMIENTOS_ENTRE_EMPRESAS.length} empresa→empresa`);

  // 11. Alianzas
  for (const a of ALIANZAS) {
    const empresaAId = empresaIdPorClave.get(a.empresaA)!;
    const empresaBId = empresaIdPorClave.get(a.empresaB)!;
    const propuestaPorId = empresaIdPorClave.get(a.propuestaPor)!;
    await db.alianza.upsert({
      where: { parOrdenado: parOrdenado(empresaAId, empresaBId) },
      update: { estado: a.estado },
      create: {
        empresaAId,
        empresaBId,
        propuestaPorId,
        estado: a.estado,
        parOrdenado: parOrdenado(empresaAId, empresaBId),
      },
    });
  }
  console.log(`Alianzas: ${ALIANZAS.length}`);

  // 12. Publicaciones
  function idAutor(autor: { tipo: "empresa" | "profesional"; clave: string }): string {
    return autor.tipo === "empresa" ? usuarioIdDeEmpresa(autor.clave) : usuarioIdPorClave.get(autor.clave)!;
  }
  function usuarioIdDeEmpresa(clave: string): string {
    const email = EMPRESAS.find((e) => e.clave === clave)!.email;
    return usuarioIdPorEmailEmpresa.get(email)!;
  }
  // Mapa auxiliar: necesitamos el userId de cada empresa (no el id de Empresa).
  const usuarioIdPorEmailEmpresa = new Map<string, string>();
  for (const e of EMPRESAS) {
    const usuario = await db.user.findUnique({ where: { email: e.email } });
    usuarioIdPorEmailEmpresa.set(e.email, usuario!.id);
  }

  for (const pub of PUBLICACIONES) {
    await db.publicacion.upsert({
      where: { id: pub.id },
      update: { contenido: pub.contenido },
      create: {
        id: pub.id,
        autorId: idAutor(pub.autor),
        tipo: pub.tipo,
        sectorId: sectorIdPorCodigo.get(pub.sector)!,
        contenido: pub.contenido,
        imagenUrl: null,
        cursoId: pub.cursoId,
        busquedaId: pub.busquedaId ? busquedaIdPorClave.get(pub.busquedaId) : undefined,
        certificacionId: pub.certificacionId,
      },
    });
  }
  console.log(`Publicaciones: ${PUBLICACIONES.length}`);

  // 13. Me gusta y comentarios
  for (const mg of ME_GUSTA) {
    const usuarioId = usuarioIdPorClave.get(mg.usuario) ?? usuarioIdDeEmpresa(mg.usuario);
    await db.meGusta.upsert({
      where: { publicacionId_usuarioId: { publicacionId: mg.publicacion, usuarioId } },
      update: {},
      create: { publicacionId: mg.publicacion, usuarioId },
    });
  }
  for (const com of COMENTARIOS) {
    const usuarioId = usuarioIdPorClave.get(com.usuario) ?? usuarioIdDeEmpresa(com.usuario);
    await db.comentario.upsert({
      where: { id: com.id },
      update: { contenido: com.contenido },
      create: { id: com.id, publicacionId: com.publicacion, usuarioId, contenido: com.contenido },
    });
  }
  console.log(`Me gusta: ${ME_GUSTA.length}, Comentarios: ${COMENTARIOS.length}`);

  // 14. Conversaciones + participantes + mensajes
  for (const conv of CONVERSACIONES) {
    const iniciadaPorId = idAutor(conv.iniciadaPor);
    const iniciadaPorEmpresaId = conv.iniciadaPorEmpresa ? empresaIdPorClave.get(conv.iniciadaPorEmpresa) : undefined;

    await db.conversacion.upsert({
      where: { id: conv.id },
      update: { cuentaParaLimite: conv.cuentaParaLimite },
      create: {
        id: conv.id,
        iniciadaPorId,
        iniciadaPorEmpresaId,
        cuentaParaLimite: conv.cuentaParaLimite,
      },
    });

    for (const participante of conv.participantes) {
      const usuarioId = idAutor(participante);
      await db.participanteConversacion.upsert({
        where: { conversacionId_usuarioId: { conversacionId: conv.id, usuarioId } },
        update: {},
        create: { conversacionId: conv.id, usuarioId },
      });
    }

    for (const [i, mensaje] of conv.mensajes.entries()) {
      const id = `${conv.id}-msg-${i + 1}`;
      await db.mensaje.upsert({
        where: { id },
        update: { contenido: mensaje.contenido },
        create: {
          id,
          conversacionId: conv.id,
          autorId: idAutor(mensaje.autor),
          contenido: mensaje.contenido,
        },
      });
    }
  }
  console.log(`Conversaciones: ${CONVERSACIONES.length}`);

  // 15. Visitas de perfil
  for (const v of VISITAS_PERFIL) {
    const visitanteId = idAutor(v.visitante);
    await db.visitaPerfil.upsert({
      where: { id: v.id },
      update: {},
      create: {
        id: v.id,
        visitanteId,
        perfilProfesionalId: v.perfilProfesional ? perfilIdPorClave.get(v.perfilProfesional) : undefined,
        empresaId: v.empresa ? empresaIdPorClave.get(v.empresa) : undefined,
      },
    });
  }
  console.log(`Visitas de perfil: ${VISITAS_PERFIL.length}`);

  console.log("\nCuentas de prueba (contraseña para todas: " + PASSWORD_DEMO + "):");
  console.log("  Empresa premium:      admin@nebulasec-academy.test");
  console.log("  Empresa gratuita:     hola@cloudforge-training.test");
  console.log("  Profesional:          mateo.herrera@correo-demo.test");
  console.log("  Profesional:          lucia.fernandez@correo-demo.test");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
