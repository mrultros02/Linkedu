import { execFileSync } from "node:child_process";

const URL_BD = "postgresql://formalink:formalink_dev@localhost:5433/formalink";

/** Consulta directa a la base de datos, para comprobar lo que de verdad se guardó. */
export function consultar(sql: string): string {
  return execFileSync("psql", [URL_BD, "-t", "-A", "-c", sql], { encoding: "utf8" }).trim();
}

/** Borra una cuenta de prueba y, en cascada, su perfil o empresa. */
export function borrarCuenta(email: string): void {
  execFileSync("psql", [URL_BD, "-q", "-c", `DELETE FROM "user" WHERE email = '${email}'`]);
}

/** Correo único por ejecución, para que las pruebas no choquen entre sí. */
export function correoDePrueba(prefijo: string): string {
  return `${prefijo}-${Date.now()}@prueba-e2e.test`;
}
