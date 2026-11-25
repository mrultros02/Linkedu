// Bloque 3 de la bienvenida (docs/landing.md): cómo funciona, por lado. Los
// seis pasos son funciones que ya existen en la aplicación; los textos están
// copiados tal cual del documento, sin reescribir ninguno.
type Paso = { titulo: string; texto: string };

const PASOS_EMPRESA: Paso[] = [
  {
    titulo: "Crea tu cuenta",
    texto: "Regístrate con el correo de tu empresa. Si su dominio coincide con tu web, quedas verificada.",
  },
  {
    titulo: "Publica una búsqueda",
    texto: "Indica título, modalidad y entre 1 y 8 habilidades que necesitas de tu sector.",
  },
  {
    titulo: "Elige con quién hablar",
    texto: "Revisa las postulaciones ordenadas por encaje y escribe a quien te interesa.",
  },
];

const PASOS_PROFESIONAL: Paso[] = [
  {
    titulo: "Crea tu perfil",
    texto: "Indica tu sector y tus habilidades, cada una con su nivel.",
  },
  {
    titulo: "Mira tu encaje",
    texto: "Encuentra las búsquedas abiertas de tu sector y cuánto encajas en cada una.",
  },
  {
    titulo: "Postúlate",
    texto: "Envía tu candidatura y sigue su estado: enviada, vista, aceptada o descartada.",
  },
];

// El número marca el orden, pero no es la única señal: cada paso lleva
// también su propio título, así que el orden se sigue leyendo aunque el
// número no se perciba (daltonismo, lectura en diagonal, etc).
function ListaPasos({ pasos }: { pasos: Paso[] }) {
  return (
    <ol className="mt-4 list-none space-y-4">
      {pasos.map((paso, indice) => (
        <li key={paso.titulo} className="flex gap-3">
          <span
            aria-hidden
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-100 font-mono text-sm font-semibold text-slate-700"
          >
            {indice + 1}
          </span>
          <div>
            <p className="font-display text-base font-semibold text-slate-900">{paso.titulo}</p>
            <p className="mt-1 text-sm text-slate-600">{paso.texto}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function ComoFunciona() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <h2 className="font-display text-xl font-bold text-slate-900">Cómo funciona</h2>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-6">
        <div>
          <h3 className="font-display text-lg font-semibold text-slate-900">
            Si eres una empresa de formación
          </h3>
          <ListaPasos pasos={PASOS_EMPRESA} />
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold text-slate-900">
            Si eres formador o creador de contenido
          </h3>
          <ListaPasos pasos={PASOS_PROFESIONAL} />
        </div>
      </div>
    </section>
  );
}
