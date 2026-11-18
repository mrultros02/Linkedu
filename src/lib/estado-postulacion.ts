// Cómo se nombra en pantalla cada estado de una postulación. En los datos el
// estado se llama RECHAZADA; aquí se dice "descartada" (docs/producto.md):
// lo mismo con menos dureza para quien lo lee en su propia ficha.
//
// Vive en un solo sitio porque lo leen dos lados con palabras distintas: la
// empresa ("Aceptada") y el profesional ("Te han aceptado").
export type TextoEstado = { empresa: string; profesional: string; clases: string };

const ESTADOS: Record<string, TextoEstado> = {
  ENVIADA: {
    empresa: "Sin ver",
    profesional: "Enviada, todavía sin abrir",
    clases: "bg-slate-100 text-slate-600",
  },
  VISTA: {
    empresa: "Vista",
    profesional: "Vista por la empresa",
    clases: "bg-info-50 text-info-600",
  },
  ACEPTADA: {
    empresa: "Aceptada",
    profesional: "Te han aceptado",
    clases: "bg-success-50 text-success-700",
  },
  RECHAZADA: {
    empresa: "Descartada",
    profesional: "Te han descartado",
    clases: "bg-slate-100 text-slate-600",
  },
};

export function textoEstadoPostulacion(estado: string): TextoEstado | null {
  return ESTADOS[estado] ?? null;
}
