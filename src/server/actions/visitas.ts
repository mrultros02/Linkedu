// Registro de visitas a un perfil (dato personal, skill rgpd-privacidad).
//
// Por qué se guarda: alimenta "quién ha visto tu perfil" (docs/producto.md).
// Nadie más que el dueño del perfil puede leer esta tabla desde la aplicación.
//
// Qué se enseña, y a quién: el **recuento** lo ve cualquier dueño en su
// tarjeta de la portada (`obtenerResumenPerfilPropio`). La **lista** de quién
// ha entrado y cuándo la ve cualquier profesional y solo la empresa premium
// (`src/server/queries/visitas.ts`). Nadie puede ver las visitas de otra
// persona.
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
