import { IconoSector } from "@/components/ui/IconoSector";
import { estiloSector } from "@/lib/sectores";

// El sector es el eje del producto: icono + nombre + color, siempre los tres.
export function EtiquetaSector({ codigo, nombre }: { codigo: string | null | undefined; nombre?: string }) {
  const estilo = estiloSector(codigo);

  return (
    <span
      className={`${estilo.etiqueta} inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium`}
    >
      <IconoSector codigo={codigo} className="size-3.5" />
      {nombre ?? estilo.nombre}
    </span>
  );
}
