"use server";

// Búsquedas publicadas (docs/producto.md): publicarlas, y postularse a ellas.
// La postulación es parte del flujo principal y no se recorta.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { Prisma } from "@/generated/prisma/client";
import { cerrarBusquedaSchema, publicarBusquedaSchema } from "@/schemas/busquedas";
import { type EstadoFormulario } from "@/schemas/cuentas";
import { postularseSchema } from "@/schemas/interacciones";
import { exigirEmpresa, exigirProfesional } from "@/server/auth/session";
import { db } from "@/server/db";

/** Primer error de cada campo, para pintarlo junto a su casilla. */
function aCampos(error: { issues: { path: PropertyKey[]; message: string }[] }): EstadoFormulario {
  const campos: Record<string, string> = {};
  for (const issue of error.issues) {
    const campo = String(issue.path[0] ?? "");
    if (campo && !campos[campo]) campos[campo] = issue.message;
  }
  return { ok: false, error: "Revisa los datos marcados.", campos };
}

/**
 * Publica una búsqueda abierta. Solo una empresa, verificada o no: el
 * distintivo decide a quién puede escribir, no si puede publicar
 * (docs/producto.md).
 *
 * Escribe **tres cosas en una sola transacción**: la búsqueda, sus
 * habilidades exigidas y la publicación del feed. La tercera no es un extra:
 * el feed solo lee la tabla de publicaciones, así que sin ella la búsqueda
 * existiría en el perfil de la empresa y en /buscar pero no aparecería en la
 * portada de nadie, que es la mitad de lo que se pide.
 *
 * Nada de lo que decide se lee del formulario: la empresa sale de la sesión y
 * el sector y las habilidades se comprueban contra lo que esa empresa tiene.
 */
export async function publicarBusqueda(
  _estadoPrevio: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const usuario = await exigirEmpresa();

  const analisis = publicarBusquedaSchema.safeParse({
    titulo: formData.get("titulo"),
    descripcion: formData.get("descripcion"),
    modalidad: formData.get("modalidad"),
    // Sin duplicados: dos casillas con el mismo id contarían dos veces en el
    // denominador del encaje y lo hundirían sin que se vea por qué.
    habilidadIds: [...new Set(formData.getAll("habilidadIds").map(String))],
  });
  if (!analisis.success) return aCampos(analisis.error);

  const empresa = await db.empresa.findUnique({
    where: { userId: usuario.id },
    select: { id: true, sectores: { select: { sectorId: true }, orderBy: { sectorId: "asc" } } },
  });
  if (!empresa) return { ok: false, error: "No encontramos tu empresa." };
  if (empresa.sectores.length === 0) {
    return { ok: false, error: "Tu empresa no tiene sector. Añade uno en tu perfil y vuelve." };
  }

  // El sector se hereda de la empresa: una empresa busca en lo suyo. No se
  // deduce de las habilidades porque alguna (linux) está en dos sectores, y
  // el sector decide quién ve la búsqueda en sus sugerencias.
  const pedido = formData.get("sectorId");
  const sectoresPropios = empresa.sectores.map((s) => s.sectorId);
  const sectorId = typeof pedido === "string" && pedido !== "" ? pedido : sectoresPropios[0];
  if (!sectoresPropios.includes(sectorId)) {
    return { ok: false, error: "Ese sector no es de tu empresa.", campos: { sectorId: "Elige uno de tus sectores" } };
  }

  // Taxonomía cerrada, comprobada contra la base de datos: una habilidad
  // inventada, o de otro sector, no entra. Si no cuadran todas no se guarda
  // ninguna, para que el encaje no se calcule sobre una lista a medias.
  const habilidades = await db.habilidad.findMany({
    where: { id: { in: analisis.data.habilidadIds }, sectores: { some: { sectorId } } },
    select: { id: true },
  });
  if (habilidades.length !== analisis.data.habilidadIds.length) {
    return {
      ok: false,
      error: "Alguna habilidad no es de ese sector.",
      campos: { habilidadIds: "Elige habilidades de la lista" },
    };
  }

  const busqueda = await db.$transaction(async (tx) => {
    const creada = await tx.busqueda.create({
      data: {
        empresaId: empresa.id,
        titulo: analisis.data.titulo,
        descripcion: analisis.data.descripcion,
        sectorId,
        modalidad: analisis.data.modalidad,
        // `estado` se queda en el ABIERTA del esquema: sin borradores, una
        // búsqueda que nadie ve no sirve de nada.
        habilidadesRequeridas: { create: habilidades.map((h) => ({ habilidadId: h.id })) },
      },
      select: { id: true },
    });

    await tx.publicacion.create({
      data: {
        autorId: usuario.id,
        tipo: "BUSQUEDA_PUBLICADA",
        sectorId,
        // El texto de la publicación es la propia descripción: la tarjeta ya
        // enseña el título aparte, así que un quinto campo sobraría.
        contenido: analisis.data.descripcion,
        busquedaId: creada.id,
      },
    });

    return creada;
  });

  revalidatePath("/");
  revalidatePath("/busquedas");
  revalidatePath(`/empresa/${empresa.id}`);
  // Fuera de la transacción y de cualquier try: `redirect` funciona lanzando.
  redirect(`/busquedas/${busqueda.id}`);
}

/**
 * Cierra una búsqueda. **No se puede deshacer**: `docs/producto.md` dice que
 * la empresa puede deshacer lo que decida sobre una postulación "mientras no
 * cierre la búsqueda", así que cerrar es justo el punto sin vuelta. Por eso en
 * pantalla va detrás de un desplegable, no de un botón suelto.
 *
 * Quién puede cerrarla no se lee del formulario: se busca filtrando por el
 * dueño, y si no aparece no se escribe nada. Mismo criterio que al decidir
 * sobre una postulación.
 */
export async function cerrarBusqueda(formData: FormData): Promise<void> {
  const usuario = await exigirEmpresa();

  const analisis = cerrarBusquedaSchema.safeParse({ busquedaId: formData.get("busquedaId") });
  if (!analisis.success) return;

  const busqueda = await db.busqueda.findFirst({
    where: { id: analisis.data.busquedaId, empresa: { userId: usuario.id } },
    select: { id: true, empresaId: true },
  });
  if (!busqueda) return;

  await db.busqueda.update({ where: { id: busqueda.id }, data: { estado: "CERRADA" } });

  revalidatePath("/");
  revalidatePath("/busquedas");
  revalidatePath(`/busquedas/${busqueda.id}`);
  revalidatePath(`/empresa/${busqueda.empresaId}`);
  // Quien se haya postulado lo ve en su pantalla, no se le avisa aparte.
  revalidatePath("/mis-postulaciones");
}

/** Solo profesionales se postulan. Formulario sin JavaScript. */
export async function postularse(formData: FormData): Promise<void> {
  const usuario = await exigirProfesional();

  const analisis = postularseSchema.safeParse({ busquedaId: formData.get("busquedaId") });
  if (!analisis.success) return;

  const perfil = await db.perfilProfesional.findUnique({
    where: { userId: usuario.id },
    select: { id: true },
  });
  if (!perfil) return;

  // Una búsqueda cerrada no admite postulaciones, y se comprueba AQUÍ además
  // de esconder el botón: el botón se puede reenviar desde una pestaña vieja
  // o a mano, así que la pantalla no es la que decide.
  const busqueda = await db.busqueda.findUnique({
    where: { id: analisis.data.busquedaId },
    select: { estado: true },
  });
  if (!busqueda || busqueda.estado !== "ABIERTA") return;

  try {
    await db.postulacion.create({
      data: { busquedaId: analisis.data.busquedaId, perfilProfesionalId: perfil.id },
    });
  } catch (error) {
    // Ya se había postulado antes: no es un error, es idempotente.
    if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) throw error;
  }

  revalidatePath("/");
  revalidatePath(`/busquedas/${analisis.data.busquedaId}`);
  revalidatePath("/mis-postulaciones");
}
