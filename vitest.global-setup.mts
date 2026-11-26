import { comprobarBaseLocal } from "./scripts/comprobar-bd-local.cjs";

export default function globalSetup() {
  comprobarBaseLocal("npm test");
}
