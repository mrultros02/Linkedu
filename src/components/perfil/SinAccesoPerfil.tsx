import { Tarjeta } from "@/components/ui/Tarjeta";

// Pantalla para quien no tiene permiso para ver un perfil (visibilidad
// SOLO_EMPRESAS_VERIFICADAS o PRIVADO, skill rgpd-privacidad). No dice el
// nombre de la persona ni ningún otro dato suyo: solo que este perfil
// concreto no está disponible para quien mira ahora.
export function SinAccesoPerfil() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">Este perfil no está disponible</h1>
      <Tarjeta className="mt-4 space-y-2">
        <p className="text-slate-700">
          Quien tiene este perfil ha limitado quién puede verlo. Puede que haga falta iniciar sesión con otra
          cuenta, o simplemente no esté disponible para ti.
        </p>
      </Tarjeta>
    </main>
  );
}
