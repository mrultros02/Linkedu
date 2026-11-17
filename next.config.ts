import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Prisma y pg se cargan en el servidor con require(), no los empaqueta Turbopack.
  serverExternalPackages: ["@prisma/client", "pg"],
  // `cacheComponents` viene activado en la plantilla de Next 16, pero obliga a envolver
  // en <Suspense> o cachear cada lectura de base de datos. En FormaLink casi todo es
  // dinámico y por usuario (feed, perfiles, mensajes), así que lo dejamos desactivado.
  // `partialPrefetching` depende de él.
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
