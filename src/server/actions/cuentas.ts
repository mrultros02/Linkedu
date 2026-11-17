"use server";

// Server actions de cuentas: registro e inicio de sesión.
// La contraseña la cifra Better Auth; aquí solo validamos con Zod y creamos,
// junto con la cuenta, su fila de dominio (PerfilProfesional o Empresa).
// Si la fila de dominio falla, se borra la cuenta: nunca queda huérfana.
import { APIError } from "better-auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  type EstadoFormulario,
  inicioSesionSchema,
  registroEmpresaSchema,
  registroProfesionalSchema,
} from "@/schemas/cuentas";
import { auth } from "@/server/auth/config";
import { marcarComoInvitado, olvidarInvitado } from "@/server/auth/invitado";
import { db } from "@/server/db";

function erroresDeCampos(issues: { path: PropertyKey[]; message: string }[]): Record<string, string> {
  const campos: Record<string, string> = {};
  for (const issue of issues) {
    const clave = String(issue.path[0] ?? "general");
    if (!(clave in campos)) campos[clave] = issue.message;
  }
  return campos;
}

/** Registro de una cuenta nueva, profesional o de empresa, con su fila de dominio. */
export async function registrarCuenta(
  _estadoPrevio: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const esEmpresa = formData.get("tipoCuenta") === "EMPRESA";
  const datosBase = {
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const analisis = esEmpresa
    ? registroEmpresaSchema.safeParse({
        tipoCuenta: "EMPRESA",
        ...datosBase,
        web: formData.get("web"),
        sectorIds: formData.getAll("sectorIds"),
      })
    : registroProfesionalSchema.safeParse({
        tipoCuenta: "PROFESIONAL",
        ...datosBase,
        sectorId: formData.get("sectorId"),
      });

  if (!analisis.success) {
    return {
      ok: false,
      error: "Revisa los datos marcados.",
      campos: erroresDeCampos(analisis.error.issues),
    };
  }

  const datos = analisis.data;
  let userId: string;

  try {
    const resultado = await auth.api.signUpEmail({
      body: {
        name: datos.name,
        email: datos.email,
        password: datos.password,
        tipoCuenta: datos.tipoCuenta,
      },
    });
    userId = resultado.user.id;
  } catch (error) {
    if (error instanceof APIError) {
      // Better Auth distingue los casos; no los metemos todos en el mismo saco.
      const codigo = (error.body as { code?: string } | undefined)?.code;

      if (codigo?.startsWith("USER_ALREADY_EXISTS")) {
        return {
          ok: false,
          error: "Ese correo ya tiene una cuenta. Inicia sesión o usa otro.",
          campos: { email: "Ese correo ya tiene una cuenta" },
        };
      }

      if (codigo === "PASSWORD_TOO_SHORT") {
        return {
          ok: false,
          error: "Revisa los datos marcados.",
          campos: { password: "La contraseña necesita al menos 8 caracteres" },
        };
      }

      // Cualquier otro error de la API: mensaje honesto en vez de uno inventado.
      return { ok: false, error: "No se pudo crear la cuenta. Revisa los datos e inténtalo de nuevo." };
    }
    throw error;
  }

  try {
    if (datos.tipoCuenta === "PROFESIONAL") {
      const sector = await db.sector.findUnique({ where: { id: datos.sectorId } });
      if (!sector) throw new Error("El sector elegido no existe");

      await db.perfilProfesional.create({
        data: {
          userId,
          // Campo obligatorio que no se pide en un registro rápido: se puede
          // editar después desde el perfil. docs/producto.md no lo pide aquí.
          titular: `Formador/a de ${sector.nombre}`,
          sectorId: sector.id,
        },
      });
    } else {
      const sectoresValidos = await db.sector.count({ where: { id: { in: datos.sectorIds } } });
      if (sectoresValidos !== datos.sectorIds.length) throw new Error("Hay un sector que no existe");

      await db.empresa.create({
        data: {
          userId,
          nombre: datos.name,
          web: datos.web,
          sectores: { create: datos.sectorIds.map((sectorId) => ({ sectorId })) },
        },
      });
    }
  } catch {
    // Una cuenta sin su fila de dominio es inútil: se deshace el registro.
    await db.user.delete({ where: { id: userId } }).catch(() => {});
    return { ok: false, error: "No se pudo completar el registro. Inténtalo de nuevo." };
  }

  redirect("/verificar-correo");
}

/** Inicio de sesión. El error es siempre el mismo, exista o no el correo. */
export async function iniciarSesion(
  _estadoPrevio: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const analisis = inicioSesionSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!analisis.success) {
    return {
      ok: false,
      error: "Revisa los datos marcados.",
      campos: erroresDeCampos(analisis.error.issues),
    };
  }

  try {
    await auth.api.signInEmail({ body: analisis.data });
  } catch {
    return { ok: false, error: "Correo o contraseña incorrectos." };
  }

  redirect("/");
}

/** Cierre de sesión, para el botón de la portada. */
export async function cerrarSesion(): Promise<void> {
  await auth.api.signOut({ headers: await headers() });
  await olvidarInvitado();
  redirect("/entrar");
}

/** "Entrar como invitado": se puede mirar sin cuenta, no actuar. */
export async function entrarComoInvitado(): Promise<void> {
  await marcarComoInvitado();
  redirect("/");
}
