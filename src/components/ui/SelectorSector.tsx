import { IconoSector } from "@/components/ui/IconoSector";
import { estiloSector } from "@/lib/sectores";

type Props = {
  sector: { id: string; codigo: string; nombre: string };
  name: string;
  tipo: "radio" | "checkbox";
};

// Selector de sector para formularios (registro, edición de perfil más adelante):
// el sector es el eje del producto, así que luce con su icono y color propios
// incluso al elegirlo. La casilla real queda accesible (solo oculta visualmente,
// `sr-only`), así que el estado marcado/no marcado lo anuncia el lector de
// pantalla igual que cualquier radio o checkbox; el borde y el grosor del texto
// lo confirman visualmente sin depender solo del color. docs/guia-visual.md
export function SelectorSector({ sector, name, tipo }: Props) {
  const estilo = estiloSector(sector.codigo);

  return (
    <label className="cursor-pointer">
      <input type={tipo} name={name} value={sector.id} className="peer sr-only" />
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border-2 border-transparent px-3 py-1.5 text-sm font-medium transition-colors peer-checked:border-current peer-checked:font-semibold peer-focus-visible:ring-2 peer-focus-visible:ring-brand-600 peer-focus-visible:ring-offset-2 ${estilo.etiqueta}`}
      >
        <IconoSector codigo={sector.codigo} className="size-3.5" />
        {sector.nombre}
      </span>
    </label>
  );
}
