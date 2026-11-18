// Edición del propio perfil, con los campos principales (docs/producto.md:
// la "edición avanzada" —certificaciones, cursos, alianzas, búsquedas— queda
// para la siguiente fase). No hay id en la URL a propósito: solo se edita el
// perfil de quien ha iniciado sesión.
import Link from "next/link";

import { FormularioEmpresa } from "@/app/(app)/editar-perfil/FormularioEmpresa";
import { FormularioPerfilProfesional } from "@/app/(app)/editar-perfil/FormularioPerfilProfesional";
import { BarraInferior } from "@/components/layout/BarraInferior";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { exigirUsuario } from "@/server/auth/session";
import { obtenerEdicionDePerfil } from "@/server/queries/perfil-edicion";
import { obtenerRutaPerfilPropio } from "@/server/queries/perfil";

export const dynamic = "force-dynamic";

export default async function EditarPerfil() {
  const usuario = await exigirUsuario();

  const [edicion, rutaPerfilPropio] = await Promise.all([
    obtenerEdicionDePerfil(usuario),
    obtenerRutaPerfilPropio(usuario),
  ]);

  return (
    <main className="mx-auto max-w-2xl px-4 py-6 pb-24 sm:px-6 lg:pb-6">
      {rutaPerfilPropio ? (
        <Link
          href={rutaPerfilPropio}
          className="inline-flex min-h-11 items-center text-sm font-medium text-brand-700 hover:underline"
        >
          ← Ver mi perfil
        </Link>
      ) : null}

      <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">Editar perfil</h1>

      <div className="mt-4">
        {edicion === null ? (
          <Tarjeta>
            <p className="text-slate-600">
              No encontramos tu perfil. Si acabas de crear la cuenta, vuelve a entrar.
            </p>
          </Tarjeta>
        ) : edicion.tipo === "PROFESIONAL" ? (
          <FormularioPerfilProfesional edicion={edicion} />
        ) : (
          <FormularioEmpresa edicion={edicion} correo={usuario.email} />
        )}
      </div>

      <BarraInferior rutaPerfilPropio={rutaPerfilPropio} />
    </main>
  );
}
