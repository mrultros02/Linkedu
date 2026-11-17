// Validación compartida entre el navegador y el servidor.
// El servidor SIEMPRE vuelve a validar: nunca se confía en lo que llega del cliente.
import { z } from "zod";

export const TIPOS_CUENTA = ["PROFESIONAL", "EMPRESA"] as const;
export const PLANES = ["GRATUITO", "PREMIUM"] as const;

export type TipoCuenta = (typeof TIPOS_CUENTA)[number];
export type Plan = (typeof PLANES)[number];

export const tipoCuentaSchema = z.enum(TIPOS_CUENTA);
export const planSchema = z.enum(PLANES);

const correo = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Escribe tu correo")
  .email("Ese correo no parece válido");

const contrasena = z
  .string()
  .min(8, "La contraseña necesita al menos 8 caracteres")
  .max(128, "La contraseña es demasiado larga");

const nombre = z
  .string()
  .trim()
  .min(2, "Escribe un nombre")
  .max(80, "El nombre es demasiado largo");

// El sector es el eje del producto (docs/producto.md): toda cuenta se crea
// junto con su sector o sectores, nunca sin ellos.
const sectorId = z.string().trim().min(1, "Elige un sector");

export const registroProfesionalSchema = z.object({
  tipoCuenta: z.literal("PROFESIONAL"),
  name: nombre,
  email: correo,
  password: contrasena,
  sectorId,
});

export const registroEmpresaSchema = z.object({
  tipoCuenta: z.literal("EMPRESA"),
  name: nombre,
  email: correo,
  password: contrasena,
  // Sirve para comprobar que el dominio del correo coincide (src/lib/dominios.ts).
  web: z
    .string()
    .trim()
    .min(4, "Escribe la web de la empresa")
    .max(200, "La dirección es demasiado larga"),
  sectorIds: z.array(sectorId).min(1, "Elige al menos un sector"),
});

export const registroSchema = z.discriminatedUnion("tipoCuenta", [
  registroProfesionalSchema,
  registroEmpresaSchema,
]);

export const inicioSesionSchema = z.object({
  email: correo,
  password: z.string().min(1, "Escribe tu contraseña"),
});

export type DatosRegistro = z.infer<typeof registroSchema>;
export type DatosInicioSesion = z.infer<typeof inicioSesionSchema>;

// Forma común del resultado de las server actions de cuentas (registro e
// inicio de sesión), para que los formularios muestren error general y
// errores por campo de la misma manera. Vive aquí (no en un archivo "use
// server") porque un módulo de servidor solo puede exportar funciones async.
export type EstadoFormulario = {
  ok: boolean;
  error?: string;
  campos?: Record<string, string>;
};

export const ESTADO_INICIAL: EstadoFormulario = { ok: false };
