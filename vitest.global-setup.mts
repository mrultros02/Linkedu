import { comprobarBaseLocal } from "./scripts/comprobar-bd-local.mjs";

export default function globalSetup() {
  comprobarBaseLocal("npm test");
}
