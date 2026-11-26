// Taxonomía controlada: sectores y habilidades, con su relación. La usan
// `prisma/seed.ts` (datos de demostración completos, solo para el equipo de
// desarrollo) y `prisma/seed-taxonomia.ts` (solo esto, seguro de ejecutar
// contra cualquier base, incluida la de producción: sin él la aplicación no
// funciona, porque no se puede registrar nadie ni publicar una búsqueda sin
// sector ni habilidades).

export const SECTORES = [
  { codigo: "ciberseguridad", nombre: "Ciberseguridad", color: "#9D174D" },
  { codigo: "cloud-devops", nombre: "Cloud y DevOps", color: "#0369A1" },
  { codigo: "desarrollo-software", nombre: "Desarrollo de software", color: "#C2410C" },
  { codigo: "datos-ia", nombre: "Datos e IA", color: "#7C3AED" },
] as const;

export const HABILIDADES: { codigo: string; nombre: string; sectores: string[] }[] = [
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
