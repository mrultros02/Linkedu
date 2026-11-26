import { comprobarBaseLocal } from "./scripts/comprobar-bd-local.cjs";

export default function globalSetup() {
  // Las pruebas de navegador escriben de verdad en la base de datos a
  // través del servidor de desarrollo: nunca deben correr contra una base
  // que no sea la local del equipo.
  comprobarBaseLocal("npm run test:e2e");
}
