import type { Metadata } from "next";

import { BotonEnlace } from "@/components/ui/Boton";
import { Tarjeta } from "@/components/ui/Tarjeta";

export const metadata: Metadata = {
  title: "Privacidad – LinkEdu",
};

// Aviso de privacidad real para una demostración de evaluación, no para un
// servicio en producción (skill rgpd-privacidad). Los otros tres enlaces del
// pie de la bienvenida (contacto, términos, cookies) siguen yendo a
// `/legal/pendiente`: aquí solo se cubre lo que de verdad hace falta, que es
// decir qué pasa con los datos que alguien pueda introducir.
export default function PaginaPrivacidad() {
  return (
    <Tarjeta>
      <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">Privacidad</h1>

      <p className="mt-4 text-base text-slate-600">
        LinkEdu es, por ahora, una <strong>demostración de evaluación</strong>, no un servicio real
        en marcha. Por eso: <strong>no introduzcas datos personales reales</strong> (nombre, correo,
        foto o cualquier otro dato que te identifique). Usa un nombre y un correo inventados.
      </p>

      <h2 className="mt-6 text-base font-semibold text-slate-900">Qué se guarda</h2>
      <p className="mt-2 text-base text-slate-600">
        Lo que escribas al registrarte (nombre, correo, contraseña cifrada) y, según el tipo de
        cuenta, tu sector, tus habilidades, tu ubicación y disponibilidad, o la descripción y web de
        tu empresa. También lo que generes usando la aplicación: publicaciones, comentarios,
        &ldquo;me gusta&rdquo;, mensajes, búsquedas publicadas, postulaciones, conexiones y las
        visitas a perfiles.
      </p>

      <h2 className="mt-6 text-base font-semibold text-slate-900">Para qué se usa</h2>
      <p className="mt-2 text-base text-slate-600">
        Solo para que la propia aplicación funcione: mostrar el feed, calcular el encaje entre
        perfiles y búsquedas, la mensajería y el resto de pantallas. Nada se usa con fines
        publicitarios ni se comparte con terceros.
      </p>

      <h2 className="mt-6 text-base font-semibold text-slate-900">Quién puede verlo</h2>
      <p className="mt-2 text-base text-slate-600">
        Depende de la visibilidad que elijas en tu perfil (pública, solo empresas verificadas o
        privada), que puedes cambiar en cualquier momento desde &ldquo;Editar perfil&rdquo;.
      </p>

      <h2 className="mt-6 text-base font-semibold text-slate-900">Cuánto tiempo se conserva</h2>
      <p className="mt-2 text-base text-slate-600">
        Solo mientras dure la evaluación de esta demostración. La base de datos puede vaciarse por
        completo en cualquier momento y sin aviso previo.
      </p>

      <h2 className="mt-6 text-base font-semibold text-slate-900">Tus derechos</h2>
      <p className="mt-2 text-base text-slate-600">
        Puedes pedir el acceso, la rectificación o el borrado de tus datos contactando con quien
        administra esta demostración.
      </p>

      <BotonEnlace href="/" className="mt-6 w-full">
        Volver a la portada
      </BotonEnlace>
    </Tarjeta>
  );
}
