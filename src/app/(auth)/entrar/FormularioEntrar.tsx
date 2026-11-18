"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Boton } from "@/components/ui/Boton";
import { Campo } from "@/components/ui/Campo";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { ESTADO_INICIAL } from "@/schemas/cuentas";
import { iniciarSesion } from "@/server/actions/cuentas";

export function FormularioEntrar() {
  const [estado, formAction, enviando] = useActionState(iniciarSesion, ESTADO_INICIAL);

  return (
    <Tarjeta className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Entra en FormaLink</h1>
        <p className="mt-1 text-sm text-slate-600">Accede con tu correo y tu contraseña.</p>
      </div>

      <form action={formAction} className="space-y-5" noValidate>
        <Campo
          etiqueta="Correo"
          type="email"
          name="email"
          autoComplete="email"
          required
          error={estado.campos?.email}
        />

        <Campo
          etiqueta="Contraseña"
          type="password"
          name="password"
          autoComplete="current-password"
          required
          error={estado.campos?.password}
        />

        {estado.error ? (
          <p role="alert" className="rounded-lg border border-error-700/20 bg-error-50 px-3 py-2 text-sm text-error-700">
            {estado.error}
          </p>
        ) : null}

        <Boton type="submit" disabled={enviando} className="w-full">
          {enviando ? "Entrando…" : "Entrar"}
        </Boton>
      </form>

      <p className="text-center text-sm text-slate-600">
        ¿Aún no tienes cuenta?{" "}
        <Link href="/registro" className="font-medium text-brand-700 hover:underline">
          Crea una
        </Link>
      </p>
    </Tarjeta>
  );
}
