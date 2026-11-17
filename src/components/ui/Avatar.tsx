import { iniciales } from "@/lib/iniciales";
import { estiloSector } from "@/lib/sectores";

const TAMANOS = {
  sm: "size-8 text-xs",
  md: "size-12 text-sm",
  lg: "size-20 text-xl",
} as const;

type Props = {
  nombre: string;
  /** Cuando haya subida de imágenes, la ruta de la foto. Mientras: iniciales. */
  foto?: string | null;
  /** Tiñe las iniciales con el color del sector (docs/guia-visual.md, decisión 7). */
  sector?: string | null;
  tamano?: keyof typeof TAMANOS;
};

export function Avatar({ nombre, foto, sector, tamano = "md" }: Props) {
  const estilo = estiloSector(sector);

  if (foto) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- las fotos son archivos locales de public/
      <img
        src={foto}
        alt={nombre}
        className={`${TAMANOS[tamano]} rounded-full object-cover`}
      />
    );
  }

  return (
    <span
      // El nombre ya aparece escrito al lado, así que las iniciales son decorativas.
      aria-hidden
      className={`${TAMANOS[tamano]} ${estilo.avatar} inline-flex shrink-0 items-center justify-center rounded-full font-display font-semibold`}
    >
      {iniciales(nombre)}
    </span>
  );
}
