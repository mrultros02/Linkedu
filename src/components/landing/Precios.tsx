import { BotonEnlace } from "@/components/ui/Boton";
import { Tarjeta } from "@/components/ui/Tarjeta";

// Bloque 6 de la bienvenida (docs/landing.md): la tabla de precios. Todos los
// textos de las celdas, la letra pequeña y los botones están copiados tal
// cual del documento aprobado; no se reescribe ni resume ninguna celda.
//
// Decisión de maquetación tomada aquí (no estaba cerrada en el encargo): la
// cabecera de los dos planes —"Gratuito" / "Premium", con el precio grande y
// su letra pequeña pegada debajo— se pinta UNA sola vez, antes de los tres
// bloques, en vez de repetirla dentro de cada una de las tres tarjetas.
// Repetirla tres veces habría repetido también el precio grande tres veces,
// que es justo lo que la redacción del encargo no sugiere ("como número
// grande en la cabecera de Premium", en singular), y con catorce filas ya hay
// bastante texto. Las tres tarjetas se quedan solo con su H3 (el "para
// quién") y las filas.

type Fila = {
  funcion: string;
  gratuito: React.ReactNode;
  premium: React.ReactNode;
  /** Filas 13 y 14: las dos únicas donde el premium añade algo de verdad. */
  premiumDestacado?: boolean;
};

const BLOQUE_A: Fila[] = [
  {
    funcion: "El feed de tu sector",
    gratuito:
      "Los cuatro tipos de publicación mezclados: publicaciones, logros, novedades de curso y " +
      "búsquedas. Publicas, das me gusta y comentas sin límite, y filtras por sector desde el " +
      "buscador de arriba.",
    premium: "Igual.",
  },
  {
    funcion: "Buscar, en dos pestañas",
    gratuito:
      "Formadores por sector, texto y habilidades, ordenados por encaje y con filtro de encaje " +
      "mínimo. Empresas por sector, con el número de búsquedas abiertas de cada una y filtro de " +
      "verificadas.",
    premium: "Igual.",
  },
  {
    funcion: "El encaje, explicado",
    gratuito:
      "Cada porcentaje dice en qué coincidís y qué falta: «encaja al 67 %, le falta Terraform». " +
      "En la búsqueda, en el feed y en cada postulación.",
    premium: "Igual: el encaje no se vende, es el producto.",
  },
  {
    funcion: "Mirar sin cuenta",
    gratuito:
      "Puedes ver el feed, los perfiles públicos y las búsquedas sin registrarte. Para dar me " +
      "gusta, comentar, escribir o postularte hace falta cuenta.",
    premium: "Igual.",
  },
];

const BLOQUE_B: Fila[] = [
  {
    funcion: "Tu perfil",
    gratuito:
      "Titular, resumen, sector, ubicación, disponibilidad, tus habilidades con su nivel y quién " +
      "puede ver tu perfil: cualquiera, solo empresas verificadas o nadie.",
    premium: "Igual: los formadores no pagan.",
  },
  {
    funcion: "Postularte a una búsqueda",
    gratuito:
      "Te postulas a cualquier búsqueda abierta y ves el estado de cada una: enviada, vista, " +
      "aceptada o descartada, con su encaje de hoy.",
    premium: "Igual: los formadores no pagan.",
  },
  {
    funcion: "A quién puedes escribir",
    gratuito:
      "A tus conexiones aceptadas, a las empresas que sigues y a aquellas a cuyas búsquedas te " +
      "has postulado. Y a cualquiera que te haya escrito antes: responder siempre se puede. Sin " +
      "límite mensual.",
    premium: "Igual: los formadores no pagan.",
  },
  {
    funcion: "Quién ha visto tu perfil",
    gratuito: "La lista completa de quién ha entrado y cuándo.",
    premium: "Igual: para un formador esto ya es gratis.",
  },
];

const BLOQUE_C: Fila[] = [
  {
    funcion: "Tu perfil de empresa",
    gratuito:
      "Nombre, descripción, web y los sectores en los que trabajas, con tus búsquedas abiertas a " +
      "la vista.",
    premium: "Igual.",
  },
  {
    funcion: "Distintivo de verificación",
    gratuito: "Lo consigues confirmando un correo de tu propio dominio que coincida con tu web. Gratis.",
    premium: "Igual: la verificación no se compra.",
  },
  {
    funcion: "Publicar y cerrar búsquedas",
    gratuito:
      "Publicas todas las búsquedas que quieras, sin límite, con título, texto, modalidad y de 1 " +
      "a 8 habilidades de tu sector. Y las cierras cuando quieras.",
    premium: "Igual: el número de búsquedas no depende del plan.",
  },
  {
    funcion: "Las postulaciones que recibes",
    gratuito:
      "Todas, ordenadas por encaje, diciendo en qué coincide cada persona y qué le falta. " +
      "Aceptas o descartas, y puedes deshacerlo mientras la búsqueda siga abierta.",
    premium: "Igual.",
  },
  {
    funcion: "Conversaciones nuevas al mes",
    gratuito: (
      <>
        15 conversaciones <strong>nuevas</strong> al mes con formadores con los que no tienes
        relación previa.
      </>
    ),
    premium: (
      <>
        100 conversaciones <strong>nuevas</strong> al mes.
      </>
    ),
    premiumDestacado: true,
  },
  {
    funcion: "Quién ha visto tu perfil",
    gratuito: (
      <>
        <strong>El número de visitas</strong> que ha recibido tu perfil.
      </>
    ),
    premium: (
      <>
        <strong>La lista completa</strong>: quién ha entrado y cuándo.
      </>
    ),
    premiumDestacado: true,
  },
];

const LETRA_PEQUENA: { lead: string; resto: React.ReactNode }[] = [
  {
    lead: "Los formadores no pagan.",
    resto:
      "No existe plan premium para profesionales, y esta tabla no es la antesala de uno: para " +
      "un formador o creador de contenido, FormaLink es gratis entero.",
  },
  {
    lead: 'Qué cuenta como "conversación nueva".',
    resto: (
      <>
        Solo las que abres tú, empresa, con un formador con el que no tenías relación previa.
        Responder no cuenta. Tampoco cuentan las conversaciones con quien ya te sigue o se ha
        postulado a una de tus búsquedas. Se cuenta por mes natural. Para escribir a un formador
        con el que no tienes relación hace falta estar verificada; sin verificar puedes escribir a
        quien se haya postulado a una de tus búsquedas.
      </>
    ),
  },
  {
    lead: "Visitas y privacidad.",
    resto: (
      <>
        Tú decides quién puede ver tu perfil —cualquiera, solo empresas verificadas o nadie— desde
        la edición de tu perfil. Las visitas de quien entra sin cuenta no se registran.
      </>
    ),
  },
  {
    lead: "El plan gratuito no es una prueba.",
    resto: "No caduca, no recorta el feed ni la búsqueda y no limita cuántas búsquedas publicas.",
  },
];

// Misma maquetación en los dos anchos; solo cambia la dirección. En `lg:`
// tres columnas en la misma fila (función · gratuito · premium); por debajo
// de `lg:`, la fila se apila con "Gratuito:"/"Premium:" delante de cada
// plan. El DOM es idéntico en los dos anchos (gratuito antes que premium),
// sin ningún `order-*` que lo cambie.
function FilaPrecio({ funcion, gratuito, premium, premiumDestacado = false }: Fila) {
  return (
    <div className="min-h-11 py-3 lg:grid lg:grid-cols-[minmax(0,1.3fr)_1fr_1fr] lg:items-start lg:gap-4 lg:py-4">
      <p className="font-semibold text-slate-900">{funcion}</p>
      <p className="mt-1 text-sm text-slate-600 lg:mt-0">
        <span className="font-medium text-slate-900 lg:sr-only">Gratuito: </span>
        {gratuito}
      </p>
      <p className="mt-1 text-sm text-slate-600 lg:mt-0">
        <span className="font-medium text-slate-900 lg:sr-only">Premium: </span>
        {premiumDestacado ? (
          <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-brand-700">
            Lo que añade el premium
          </span>
        ) : null}
        {premium}
      </p>
    </div>
  );
}

function BloquePrecio({ titulo, filas }: { titulo: string; filas: Fila[] }) {
  return (
    <Tarjeta>
      <h3 className="font-display text-lg font-semibold text-slate-900">{titulo}</h3>
      <div className="mt-4 divide-y divide-slate-100">
        {filas.map((fila) => (
          <FilaPrecio key={fila.funcion} {...fila} />
        ))}
      </div>
    </Tarjeta>
  );
}

export function Precios() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <h2 className="font-display text-xl font-bold text-slate-900">
        Gratis para los formadores. Casi todo gratis para las empresas.
      </h2>

      <p className="mt-4 max-w-3xl text-base text-slate-600">
        FormaLink es gratis entero para formadores y creadores de contenido: no hay plan de pago
        para profesionales. Para una empresa de formación también es gratis, con dos límites que
        el premium levanta. Te los enseñamos abajo, fila por fila.
      </p>

      {/* Aviso previo: no es adorno, evita que doce celdas "Igual" se lean
          como un engaño antes de llegar a las dos que sí cambian. */}
      <p className="mt-4 max-w-3xl rounded-xl bg-slate-100 p-4 text-sm text-slate-700">
        <strong>Hoy el premium cambia dos cosas</strong>, las dos de la cuenta de empresa: ver la
        lista de quién ha visitado tu perfil y abrir 100 conversaciones nuevas al mes en lugar de
        15. El resto de la tabla es igual en los dos planes, y lo decimos antes de que lo cuentes
        tú.
      </p>

      {/* Cabecera de los dos planes, una sola vez (ver comentario de arriba
          del archivo). El precio y su desglose van pegados al número grande,
          en el mismo golpe de vista, por el art. 60 del RDL 1/2007. */}
      <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
          <p className="font-display text-base font-semibold text-slate-900">Gratuito</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900">0 €, sin caducidad</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
          <p className="font-display text-base font-semibold text-slate-900">
            Premium <span className="font-sans text-sm font-normal text-slate-600">· solo cuentas de empresa</span>
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900">
            15 € por cuenta y mes, IVA incluido
          </p>
          <p className="mt-1 text-xs text-slate-600">
            12,40 € de base + 21 % de IVA = 15,00 € por cuenta y mes. Una empresa es una cuenta: no
            se cobra por usuario y no hay escala de planes, así que el precio no es &quot;desde&quot;
            nada.
          </p>
          <p className="mt-2 text-xs text-slate-600">
            <strong>Todavía no se puede contratar el premium.</strong> No hay forma de pagar en
            FormaLink y hoy no se cobra nada a nadie: ni a las empresas ni a los formadores.
            Publicamos el precio antes de poder cobrarlo porque preferimos que sepas de antemano
            qué será de pago el día que exista, en vez de que te lo encuentres luego. Hasta
            entonces, los 15 € son <strong>orientativos</strong> y pueden cambiar; lo que uses hoy no se te va a
            facturar.
          </p>
        </div>
      </div>

      <div className="mt-8 space-y-6">
        <BloquePrecio titulo="Igual para todo el mundo" filas={BLOQUE_A} />
        <BloquePrecio titulo="Si eres formador o creadora de contenido" filas={BLOQUE_B} />
        <BloquePrecio titulo="Si eres empresa de formación" filas={BLOQUE_C} />
      </div>

      <div className="mt-8 max-w-3xl space-y-3">
        {LETRA_PEQUENA.map((item) => (
          <p key={item.lead} className="text-xs text-slate-600">
            <strong>{item.lead}</strong> {item.resto}
          </p>
        ))}
      </div>

      {/* Botones al final del bloque, como en móvil: en `lg:` los dos lado a
          lado, por debajo solo "Crear cuenta gratis" (dos botones idénticos
          a la misma dirección, uno debajo de otro, no aportan nada). */}
      <div className="mt-8 hidden items-center gap-4 lg:flex">
        <BotonEnlace href="/registro">Crear cuenta gratis</BotonEnlace>
        <BotonEnlace href="/registro">Crear cuenta</BotonEnlace>
        <p className="text-sm text-slate-600">
          Se crea la misma cuenta por los dos botones: hoy no hay nada que contratar.
        </p>
      </div>
      <div className="mt-8 lg:hidden">
        <BotonEnlace href="/registro" className="w-full">
          Crear cuenta gratis
        </BotonEnlace>
      </div>
    </section>
  );
}
