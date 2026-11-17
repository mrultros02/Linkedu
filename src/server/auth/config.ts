// Configuración de Better Auth: cuentas con correo y contraseña.
// Lo que NO vive aquí (va en src/server/, con validación y pruebas propias):
// la verificación por dominio de la empresa, los permisos de mensajería,
// el límite mensual de conversaciones y el plan premium.
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";

import { enviarCorreo } from "@/lib/correo";
import { db } from "@/server/db";
import { revisarVerificacionDeEmpresa } from "@/server/empresas/verificacion";

export const opcionesAuth = {
  database: prismaAdapter(db, { provider: "postgresql" }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    // No bloqueamos el acceso sin verificar: una empresa sin verificar puede entrar,
    // pero no tiene distintivo ni puede escribir a desconocidos (docs/producto.md).
    requireEmailVerification: false,
  },

  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    // El distintivo de empresa verificada se concede aquí, no al registrarse:
    // hace falta confirmar un correo cuyo dominio coincida con la web.
    afterEmailVerification: async (user) => {
      await revisarVerificacionDeEmpresa(user.id);
    },
    sendVerificationEmail: async ({ user, url }) => {
      await enviarCorreo({
        para: user.email,
        asunto: "Confirma tu correo en FormaLink",
        cuerpo: `Para confirmar tu correo, abre este enlace:\n\n${url}`,
      });
    },
  },

  user: {
    additionalFields: {
      // PROFESIONAL | EMPRESA. Se valida con Zod al registrarse.
      tipoCuenta: { type: "string", required: true, input: true },
      // GRATUITO | PREMIUM. Nunca lo elige el usuario: se asigna en los datos.
      plan: { type: "string", required: false, defaultValue: "GRATUITO", input: false },
    },
  },

  // Permite que las server actions inicien y cierren sesión directamente.
  plugins: [nextCookies()],
} satisfies BetterAuthOptions;

export const auth = betterAuth(opcionesAuth);
