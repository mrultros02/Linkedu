// Validación del identificador que llega por la URL de los perfiles
// (/perfil/[id], /empresa/[id]). No hace falta que conozca el formato exacto
// de un cuid: basta con descartar vacíos o valores absurdamente largos antes
// de preguntarle a la base de datos. Un id bien formado que no exista acaba
// igualmente en notFound() desde la consulta.
import { z } from "zod";

export const idRutaSchema = z.string().trim().min(1).max(60);
