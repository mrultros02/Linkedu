"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { Boton } from "@/components/ui/Boton";
import { Campo } from "@/components/ui/Campo";
import { SelectorSector } from "@/components/ui/SelectorSector";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { puedeVerificarse } from "@/lib/dominios";
import { ESTADO_INICIAL, type TipoCuenta } from "@/schemas/cuentas";
import { registrarCuenta } from "@/server/actions/cuentas";
import type { SectorDisponible } from "@/server/queries/sectores";

type Props = { sectores: SectorDisponible[]; tipoInicial?: TipoCuenta };

/**
 * Avisa, sin asustar, cuando una empresa no va a poder verificarse con los
 * datos que lleva escritos. No bloquea nada: solo informa (docs/producto.md).
 */
function avisoVerificacion(correo: string, web: string): string | null {
  if (!correo.includes("@") || web.trim().length < 4) return null;

  const resultado = puedeVerificarse(correo, web);
  if (resultado.verificable) return null;

  if (resultado.motivo === "proveedor-gratuito") {
    return "Ese correo es de un proveedor gratuito (Gmail, Outlook...). Puedes crear la cuenta igual, pero sin distintivo de verificación: para conseguirlo, confirma un correo de tu propio dominio.";
  }
  if (resultado.motivo === "dominio-no-coincide") {
    return "El dominio de ese correo no coincide con la web indicada. La cuenta se crea igual, pero sin distintivo de verificación hasta que confirmes un correo de ese dominio.";
  }
  return null;
}

export function FormularioRegistro({ sectores, tipoInicial }: Props) {
  const [tipoCuenta, setTipoCuenta] = useState<TipoCuenta>(tipoInicial ?? "PROFESIONAL");
  const [correo, setCorreo] = useState("");
  const [web, setWeb] = useState("");
  const [estado, formAction, enviando] = useActionState(registrarCuenta, ESTADO_INICIAL);

  const esEmpresa = tipoCuenta === "EMPRESA";
  const aviso = esEmpresa ? avisoVerificacion(correo, web) : null;
  const errorSector = estado.campos?.sectorId ?? estado.campos?.sectorIds;

  return (
    <Tarjeta className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Crea tu cuenta</h1>
        <p className="mt-1 text-sm text-slate-600">Elige el tipo de cuenta para empezar.</p>
      </div>

      <div role="tablist" aria-label="Tipo de cuenta" className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
        {(
          [
            ["PROFESIONAL", "Soy profesional"],
            ["EMPRESA", "Soy una empresa"],
          ] as const
        ).map(([valor, etiqueta]) => (
          <button
            key={valor}
            type="button"
            role="tab"
            aria-selected={tipoCuenta === valor}
            onClick={() => setTipoCuenta(valor)}
            className={`rounded-md px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 ${
              tipoCuenta === valor ? "bg-white text-brand-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {etiqueta}
          </button>
        ))}
      </div>

      <form action={formAction} className="space-y-5" noValidate>
        <input type="hidden" name="tipoCuenta" value={tipoCuenta} />

        <Campo
          etiqueta={esEmpresa ? "Nombre de la empresa" : "Nombre"}
          name="name"
          autoComplete="name"
          required
          error={estado.campos?.name}
        />

        <Campo
          etiqueta="Correo"
          type="email"
          name="email"
          autoComplete="email"
          required
          value={correo}
          onChange={(evento) => setCorreo(evento.target.value)}
          error={estado.campos?.email}
          ayuda={esEmpresa ? "Si es el correo de tu dominio, podrás conseguir el distintivo de verificación." : undefined}
        />

        <Campo
          etiqueta="Contraseña"
          type="password"
          name="password"
          autoComplete="new-password"
          required
          error={estado.campos?.password}
          ayuda="Al menos 8 caracteres."
        />

        {esEmpresa ? (
          <Campo
            etiqueta="Web de la empresa"
            name="web"
            placeholder="www.tuempresa.test"
            autoComplete="url"
            required
            value={web}
            onChange={(evento) => setWeb(evento.target.value)}
            error={estado.campos?.web}
          />
        ) : null}

        {aviso ? (
          <p role="status" className="rounded-lg border border-warning-700/20 bg-warning-50 px-3 py-2 text-sm text-warning-700">
            {aviso}
          </p>
        ) : null}

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-700">
            {esEmpresa ? "Sectores en los que forma" : "Tu sector"}
          </legend>
          <div className="flex flex-wrap gap-2">
            {sectores.map((sector) => (
              <SelectorSector
                key={sector.id}
                sector={sector}
                name={esEmpresa ? "sectorIds" : "sectorId"}
                tipo={esEmpresa ? "checkbox" : "radio"}
              />
            ))}
          </div>
          {errorSector ? <p className="mt-1.5 text-sm text-error-700">{errorSector}</p> : null}
        </fieldset>

        {estado.error ? (
          <p role="alert" className="rounded-lg border border-error-700/20 bg-error-50 px-3 py-2 text-sm text-error-700">
            {estado.error}
          </p>
        ) : null}

        <Boton type="submit" disabled={enviando} className="w-full">
          {enviando ? "Creando cuenta…" : "Crear cuenta"}
        </Boton>
      </form>

      <p className="text-center text-sm text-slate-600">
        ¿Ya tienes cuenta?{" "}
        <Link href="/entrar" className="font-medium text-brand-700 hover:underline">
          Entra aquí
        </Link>
      </p>
    </Tarjeta>
  );
}
