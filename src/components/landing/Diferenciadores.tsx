import { CODIGOS_SECTOR } from "@/lib/sectores";
import { DistintivoVerificado } from "@/components/ui/DistintivoVerificado";
import { EtiquetaSector } from "@/components/ui/EtiquetaSector";
import { IndicadorEncaje } from "@/components/ui/IndicadorEncaje";
import { Tarjeta } from "@/components/ui/Tarjeta";

// Bloque 4 de la bienvenida (docs/landing.md): tres tarjetas que reutilizan
// componentes reales de la aplicación, con un dato de ejemplo fijo en el del
// encaje (sin sesión no hay nada que calcular).
const ENCAJE_EJEMPLO = {
  porcentaje: 67,
  coinciden: [{ id: "python-ejemplo", nombre: "Python" }],
  faltan: [{ id: "terraform-ejemplo", nombre: "Terraform" }],
};

export function Diferenciadores() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <h2 className="font-display text-xl font-bold text-slate-900">Por qué FormaLink</h2>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Tarjeta className="space-y-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900">Encaje explicado</h3>
            <p className="mt-2 text-sm text-slate-600">
              Cada perfil recibe un porcentaje según las habilidades que pide la empresa, y se
              explica qué falta: «encajas al 67 %, te falta Terraform». No es una nota misteriosa,
              es una lista.
            </p>
          </div>
          <IndicadorEncaje encaje={ENCAJE_EJEMPLO} variante="expandido" voz="segunda" />
        </Tarjeta>

        <Tarjeta className="space-y-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Empresas verificadas por dominio
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Comprobamos que la empresa usa un correo de su propio dominio, no uno gratuito como
              Gmail. Si ese dominio coincide con su web, aparece el distintivo de verificación.
            </p>
          </div>
          <p className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
            <DistintivoVerificado /> Tu empresa, verificada
          </p>
        </Tarjeta>

        <Tarjeta className="space-y-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Búsquedas abiertas, no un tablón genérico
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Cada búsqueda es de un sector concreto y dice exactamente qué habilidades hacen
              falta. Te postulas sabiendo qué te pide esa empresa, no adivinando si tu perfil le
              interesa.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {CODIGOS_SECTOR.map((codigo) => (
              <EtiquetaSector key={codigo} codigo={codigo} />
            ))}
          </div>
        </Tarjeta>
      </div>
    </section>
  );
}
