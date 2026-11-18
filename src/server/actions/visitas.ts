// Registro de visitas a un perfil (dato personal, skill rgpd-privacidad).
//
// Por qué se guarda: alimenta la función premium "quién ha visto tu perfil"
// (docs/producto.md), que solo lee `obtenerResumenPerfilPropio` cuando el
// dueño del perfil tiene plan PREMIUM. Nadie más puede leer esta tabla desde
// la aplicación.
//
// Qué se enseña: al dueño del perfil, y solo si su plan es PREMIUM, el
// recuento en su tarjeta de la portada y la lista completa en /visitas
// (`src/server/queries/visitas.ts`). A una cuenta gratuita no se le enseña ni
// el número. Nadie puede ver las visitas de otra persona.
//
// Reglas (docs/producto.md): solo se registra cuando quien mira tiene cuenta
// (el invitado no tiene identidad que guardar), nunca cuando alguien visita su
// propio perfil, y como mucho una vez al día por visitante para no duplicar
// visitas de recarga en recarga.
import type { Visitante } from "@/server/auth/session";
import { db } from "@/server/db";

function inicioDeHoy(): Date {
  const fecha = new Date();
  fecha.setHours(0, 0, 0, 0);
  return fecha;
}

/** `duenoUserId` es el propietario del perfil visitado: si coincide con quien mira, no se registra nada. */
export async function registrarVisitaPerfilProfesional(
  visitante: Visitante,
  perfilProfesionalId: string,
  duenoUserId: string,
): Promise<void> {
  if (visitante.tipo !== "usuario") return;
  if (visitante.usuario.id === duenoUserId) return;

  const yaRegistradaHoy = await db.visitaPerfil.findFirst({
    where: {
      visitanteId: visitante.usuario.id,
      perfilProfesionalId,
      creadoEn: { gte: inicioDeHoy() },
    },
    select: { id: true },
  });
  if (yaRegistradaHoy) return;

  await db.visitaPerfil.create({
    data: { visitanteId: visitante.usuario.id, perfilProfesionalId },
  });
}

export async function registrarVisitaEmpresa(
  visitante: Visitante,
  empresaId: string,
  duenoUserId: string,
): Promise<void> {
  if (visitante.tipo !== "usuario") return;
  if (visitante.usuario.id === duenoUserId) return;

  const yaRegistradaHoy = await db.visitaPerfil.findFirst({
    where: {
      visitanteId: visitante.usuario.id,
      empresaId,
      creadoEn: { gte: inicioDeHoy() },
    },
    select: { id: true },
  });
  if (yaRegistradaHoy) return;

  await db.visitaPerfil.create({
    data: { visitanteId: visitante.usuario.id, empresaId },
  });
}
