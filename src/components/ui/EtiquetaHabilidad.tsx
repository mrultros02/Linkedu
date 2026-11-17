// Etiqueta de habilidad con nivel (docs/guia-visual.md, sección 6): el nivel
// se lee como puntos llenos/vacíos, no con un color por nivel (el color se
// reserva para el sector). "Kubernetes ●●●○".
const PUNTOS_POR_NIVEL: Record<string, number> = {
  BASICO: 1,
  INTERMEDIO: 2,
  AVANZADO: 3,
  EXPERTO: 4,
};

const NOMBRE_NIVEL: Record<string, string> = {
  BASICO: "Básico",
  INTERMEDIO: "Intermedio",
  AVANZADO: "Avanzado",
  EXPERTO: "Experto",
};

export function EtiquetaHabilidad({ nombre, nivel }: { nombre: string; nivel: string }) {
  const puntos = PUNTOS_POR_NIVEL[nivel] ?? 0;
  const nombreNivel = NOMBRE_NIVEL[nivel] ?? nivel;

  return (
    <li className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-sm font-mono text-slate-700">
      <span>{nombre}</span>
      <span aria-hidden>
        <span className="text-slate-700">{"●".repeat(puntos)}</span>
        <span className="text-slate-200">{"○".repeat(Math.max(0, 4 - puntos))}</span>
      </span>
      <span className="sr-only"> — nivel {nombreNivel}</span>
    </li>
  );
}
