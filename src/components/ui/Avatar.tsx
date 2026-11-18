import { iniciales } from "@/lib/iniciales";
import { descripcionDeImagen } from "@/lib/retratos";
import { estiloSector } from "@/lib/sectores";

const TAMANOS = {
  sm: "size-8 text-xs",
  md: "size-12 text-sm",
  lg: "size-20 text-xl",
} as const;

// Una persona se ve redonda; una empresa, cuadrada con las esquinas
// redondeadas (docs/guia-visual.md). Es la forma, no el color, la que dice de
// un vistazo si quien publica, escribe o visita es alguien o algo: el color
// sigue reservado al sector. El radio sube con el tamaño para que la esquina
// se vea igual de redondeada en un logotipo de 32px y en uno de 80px.
const RADIOS_EMPRESA = {
  sm: "rounded-md",
  md: "rounded-lg",
  lg: "rounded-xl",
} as const;

export type TipoAvatar = "persona" | "empresa";

type Props = {
  nombre: string;
  /** Cuando haya subida de imágenes, la ruta de la foto. Mientras: iniciales. */
  foto?: string | null;
  /** Tiñe las iniciales con el color del sector (docs/guia-visual.md, decisión 7). */
  sector?: string | null;
  tamano?: keyof typeof TAMANOS;
  /** Persona (redondo) o empresa (cuadrado con esquinas redondeadas). */
  tipo?: TipoAvatar;
};

export function Avatar({ nombre, foto, sector, tamano = "md", tipo = "persona" }: Props) {
  const estilo = estiloSector(sector);
  const radio = tipo === "empresa" ? RADIOS_EMPRESA[tamano] : "rounded-full";

  if (foto) {
    // Un retrato lleva su descripción escrita a mano (`src/lib/retratos.ts`):
    // dice algo que el texto de al lado no dice. Un logotipo no la lleva y es
    // decorativo: es una marca geométrica cuyo significado es el nombre de la
    // empresa, que ya va escrito al lado; con `alt={nombre}` el lector de
    // pantalla lo decía dos veces seguidas.
    const descripcion = descripcionDeImagen(foto);

    return (
      // eslint-disable-next-line @next/next/no-img-element -- las fotos y logotipos son archivos locales de public/
      <img
        src={foto}
        alt={descripcion ?? ""}
        aria-hidden={descripcion ? undefined : true}
        className={`${TAMANOS[tamano]} ${radio} shrink-0 object-cover`}
      />
    );
  }

  return (
    <span
      // El nombre ya aparece escrito al lado, así que las iniciales son decorativas.
      aria-hidden
      className={`${TAMANOS[tamano]} ${estilo.avatar} ${radio} inline-flex shrink-0 items-center justify-center font-display font-semibold`}
    >
      {iniciales(nombre)}
    </span>
  );
}
