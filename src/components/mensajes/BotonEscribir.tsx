import { AccionConCuenta } from "@/components/AccionConCuenta";
import { Boton } from "@/components/ui/Boton";
import { abrirConversacion } from "@/server/actions/mensajes";
import type { Visitante } from "@/server/auth/session";
import type { EstadoContacto } from "@/server/mensajeria/contacto";

// Botón "Escribir". Tres estados, y ninguno es un botón gris desactivado
// (docs/guia-visual.md, decisión 10):
//  - invitado: enlace a crear cuenta, diciendo qué gana;
//  - con cuenta pero sin permiso: una frase con lo que falta para escribirle;
//  - permitido: el botón, que abre la conversación o lleva a la que ya hay.
export function BotonEscribir({
  visitante,
  destinatarioUserId,
  estado,
  variante = "primario",
}: {
  visitante: Visitante;
  destinatarioUserId: string;
  estado: EstadoContacto;
  variante?: "primario" | "secundario";
}) {
  const formulario = (
    <form action={abrirConversacion}>
      <input type="hidden" name="destinatarioUserId" value={destinatarioUserId} />
      <Boton type="submit" variante={variante}>
        {estado.conversacionExistente ? "Ver conversación" : "Escribir"}
      </Boton>
    </form>
  );

  if (visitante.tipo !== "usuario") {
    return (
      <AccionConCuenta
        visitante={visitante}
        motivo="escribir"
        etiquetaInvitado="Crear cuenta para escribir"
        variante="boton"
      >
        {formulario}
      </AccionConCuenta>
    );
  }

  if (!estado.puedeEscribir) {
    return estado.motivo ? <p className="max-w-xs text-sm text-slate-600">{estado.motivo}</p> : null;
  }

  return formulario;
}
