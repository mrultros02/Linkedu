// Fecha relativa para el feed ("hace 2 h"): función pura, sin dependencias de
// framework, fácil de probar. docs/guia-visual.md pide fecha relativa en la
// cabecera de cada publicación.
export function fechaRelativa(fecha: Date, ahora: Date = new Date()): string {
  const diffMs = Math.max(0, ahora.getTime() - fecha.getTime());
  const minutos = Math.floor(diffMs / 60000);

  if (minutos < 1) return "ahora mismo";
  if (minutos < 60) return `hace ${minutos} min`;

  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `hace ${horas} h`;

  const dias = Math.floor(horas / 24);
  if (dias < 7) return `hace ${dias} d`;

  const semanas = Math.floor(dias / 7);
  if (dias < 30) return `hace ${semanas} sem`;

  const meses = Math.floor(dias / 30);
  if (dias < 365) return `hace ${meses} ${meses === 1 ? "mes" : "meses"}`;

  const anios = Math.floor(dias / 365);
  return `hace ${anios} ${anios === 1 ? "año" : "años"}`;
}
