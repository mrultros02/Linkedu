"use server";

// Guardar mi propio perfil. Solo el propio: el id no llega del formulario,
// se busca por `userId` de la sesión, así que no hay forma de editar el de
// otra persona aunque se manipule lo enviado.
import { revalidatePath } from "next/cache";

import { dominioDeCorreo, puedeVerificarse } from "@/lib/dominios";
import { ESTADO_INICIAL, type EstadoFormulario } from "@/schemas/cuentas";
import {
  editarEmpresaSchema,
  editarPerfilProfesionalSchema,
  nivelSchema,
} from "@/schemas/perfil-edicion";
import { exigirEmpresa, exigirProfesional } from "@/server/auth/session";
import { db } from "@/server/db";

/** Convierte los errores de Zod al formato que pintan los formularios. */
function aCampos(error: { issues: { path: PropertyKey[]; message: string }[] }): EstadoFormulario {
  const campos: Record<string, string> = {};
  for (const issue of error.issues) {
    const campo = String(issue.path[0] ?? "");
    if (campo && !campos[campo]) campos[campo] = issue.message;
  }
  return { ok: false, error: "Revisa los datos marcados.", campos };
}

/**
 * Las habilidades llegan como un `nivel-<id>` por cada habilidad que se
 * mostró, más un campo oculto con la lista de las mostradas. Así se sabe
 * cuáles hay que repasar y no se borran sin querer las que no salían en
 * pantalla (por ejemplo, las de otro sector).
 */
function leerHabilidades(formData: FormData): { habilidadId: string; nivel: string }[] | null {
  const mostradas = formData.getAll("habilidadMostrada").map(String);
  const elegidas: { habilidadId: string; nivel: string }[] = [];

  for (const habilidadId of mostradas) {
    const bruto = formData.get(`nivel-${habilidadId}`);
    const valor = typeof bruto === "string" ? bruto : "";
    if (valor === "") continue;

    const analisis = nivelSchema.safeParse(valor);
    if (!analisis.success) return null;
    elegidas.push({ habilidadId, nivel: analisis.data });
  }

  return elegidas;
}

export async function guardarPerfilProfesional(
  _estadoPrevio: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const usuario = await exigirProfesional();

  const analisis = editarPerfilProfesionalSchema.safeParse({
    titular: formData.get("titular"),
    resumen: formData.get("resumen") ?? "",
    ubicacion: formData.get("ubicacion") ?? "",
    sectorId: formData.get("sectorId"),
    disponibilidad: formData.get("disponibilidad"),
    visibilidad: formData.get("visibilidad"),
  });
  if (!analisis.success) return aCampos(analisis.error);

  const habilidades = leerHabilidades(formData);
  if (habilidades === null) return { ok: false, error: "Alguno de los niveles no es válido." };

  const perfil = await db.perfilProfesional.findUnique({
    where: { userId: usuario.id },
    select: { id: true },
  });
  if (!perfil) return { ok: false, error: "No encontramos tu perfil." };

  // El sector tiene que ser uno de la taxonomía: nunca se guarda lo que llegue.
  const sector = await db.sector.findUnique({
    where: { id: analisis.data.sectorId },
    select: { id: true },
  });
  if (!sector) return { ok: false, error: "Ese sector no existe.", campos: { sectorId: "Elige un sector" } };

  const mostradas = formData.getAll("habilidadMostrada").map(String);

  await db.$transaction([
    db.perfilProfesional.update({
      where: { id: perfil.id },
      data: {
        titular: analisis.data.titular,
        resumen: analisis.data.resumen,
        ubicacion: analisis.data.ubicacion,
        sectorId: sector.id,
        disponibilidad: analisis.data.disponibilidad,
        visibilidad: analisis.data.visibilidad,
      },
    }),
    // Solo se tocan las habilidades que se mostraron: las demás se quedan.
    db.habilidadProfesional.deleteMany({
      where: { perfilProfesionalId: perfil.id, habilidadId: { in: mostradas } },
    }),
    db.habilidadProfesional.createMany({
      data: habilidades.map((h) => ({
        perfilProfesionalId: perfil.id,
        habilidadId: h.habilidadId,
        nivel: h.nivel as "BASICO" | "INTERMEDIO" | "AVANZADO" | "EXPERTO",
      })),
      skipDuplicates: true,
    }),
  ]);

  revalidatePath("/");
  revalidatePath(`/perfil/${perfil.id}`);
  revalidatePath("/editar-perfil");
  return { ...ESTADO_INICIAL, ok: true };
}

export async function guardarPerfilEmpresa(
  _estadoPrevio: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const usuario = await exigirEmpresa();

  const analisis = editarEmpresaSchema.safeParse({
    nombre: formData.get("nombre"),
    descripcion: formData.get("descripcion") ?? "",
    web: formData.get("web"),
    sectorIds: formData.getAll("sectorIds").map(String),
  });
  if (!analisis.success) return aCampos(analisis.error);

  const empresa = await db.empresa.findUnique({
    where: { userId: usuario.id },
    select: { id: true, verificada: true },
  });
  if (!empresa) return { ok: false, error: "No encontramos tu empresa." };

  const sectores = await db.sector.findMany({
    where: { id: { in: analisis.data.sectorIds } },
    select: { id: true },
  });
  if (sectores.length === 0) {
    return { ok: false, error: "Ese sector no existe.", campos: { sectorIds: "Elige al menos un sector" } };
  }

  // El distintivo depende de que el dominio del correo coincida con la web
  // (docs/producto.md). Si se cambia la web a otro dominio, el distintivo
  // deja de ser cierto, así que se retira aquí mismo: si no, bastaría con
  // verificarse con un dominio y luego cambiar la web a otro.
  const sigueCoincidiendo = puedeVerificarse(usuario.email, analisis.data.web).verificable;
  const verificada = empresa.verificada && sigueCoincidiendo;
  const dominioVerificado = verificada ? dominioDeCorreo(usuario.email) : null;

  await db.$transaction([
    db.empresa.update({
      where: { id: empresa.id },
      data: {
        nombre: analisis.data.nombre,
        descripcion: analisis.data.descripcion,
        web: analisis.data.web,
        verificada,
        dominioVerificado,
      },
    }),
    db.empresaSector.deleteMany({ where: { empresaId: empresa.id } }),
    db.empresaSector.createMany({
      data: sectores.map((sector) => ({ empresaId: empresa.id, sectorId: sector.id })),
      skipDuplicates: true,
    }),
    // El nombre que se ve en el feed y en la mensajería es el de la cuenta.
    db.user.update({ where: { id: usuario.id }, data: { name: analisis.data.nombre } }),
  ]);

  revalidatePath("/");
  revalidatePath(`/empresa/${empresa.id}`);
  revalidatePath("/editar-perfil");

  if (empresa.verificada && !verificada) {
    return {
      ok: true,
      error:
        "Guardado. Hemos retirado el distintivo de verificación porque el dominio de tu correo ya no coincide con la web.",
    };
  }
  return { ...ESTADO_INICIAL, ok: true };
}
