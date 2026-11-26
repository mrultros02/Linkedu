import { redirect } from "next/navigation";

import type { TipoCuenta } from "@/schemas/cuentas";
import { obtenerUsuario } from "@/server/auth/session";
import { listarSectores } from "@/server/queries/sectores";

import { FormularioRegistro } from "./FormularioRegistro";

// Qué pestaña preseleccionar según el `?tipo=` con que se llega (por
// ejemplo, desde los dos accesos de la bienvenida). Cualquier valor no
// reconocido, o su ausencia, se queda en el de hoy: PROFESIONAL.
const TIPOS_POR_PARAMETRO: Record<string, TipoCuenta> = {
  empresa: "EMPRESA",
  profesional: "PROFESIONAL",
};

// Si llega desde una acción que pedía cuenta, se le explica por qué está aquí.
const MOTIVOS: Record<string, string> = {
  "me-gusta": "Crea tu cuenta para dar me gusta a las publicaciones.",
  comentar: "Crea tu cuenta para comentar.",
  conectar: "Crea tu cuenta para conectar con otros formadores.",
  seguir: "Crea tu cuenta para seguir empresas de formación.",
  escribir: "Crea tu cuenta para escribir mensajes.",
  postularse: "Crea tu cuenta para postularte a esta búsqueda.",
  publicar: "Crea tu cuenta para publicar.",
  contacto: "Crea tu cuenta para ver los datos de contacto.",
};

export default async function PaginaRegistro({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const usuario = await obtenerUsuario();
  if (usuario) redirect("/");

  const params = await searchParams;
  const clave = Array.isArray(params.motivo) ? params.motivo[0] : params.motivo;
  const motivo = clave ? MOTIVOS[clave] : undefined;

  const claveTipo = Array.isArray(params.tipo) ? params.tipo[0] : params.tipo;
  const tipoInicial = claveTipo ? TIPOS_POR_PARAMETRO[claveTipo] : undefined;

  const sectores = await listarSectores();

  return (
    <>
      <p role="status" className="mb-5 rounded-lg bg-warning-50 px-3 py-2 text-sm text-warning-700">
        Esto es una demostración: no uses datos reales.
      </p>
      {motivo ? (
        <p
          role="status"
          className="mb-5 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-800"
        >
          {motivo}
        </p>
      ) : null}
      <FormularioRegistro sectores={sectores} tipoInicial={tipoInicial} />
    </>
  );
}
