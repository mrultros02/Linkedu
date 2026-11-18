// Nombres de las modalidades para la interfaz. La modalidad la decide quien
// pone el curso o la búsqueda, nunca el formador: por eso solo aparece en
// cursos de empresa y en búsquedas publicadas (docs/producto.md).
const NOMBRES: Record<string, string> = {
  PRESENCIAL: "Presencial",
  ONLINE: "Online",
  BOOTCAMP: "Bootcamp",
};

/** "ONLINE" → "Online". Devuelve el código tal cual si no lo reconoce. */
export function nombreModalidad(codigo: string): string {
  return NOMBRES[codigo] ?? codigo;
}
