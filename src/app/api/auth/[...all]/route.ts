// Todas las peticiones de autenticación (registro, inicio y cierre de sesión,
// confirmación de correo) las atiende Better Auth en /api/auth/*.
import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/server/auth/config";

export const { GET, POST } = toNextJsHandler(auth.handler);
