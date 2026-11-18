-- La modalidad (presencial, online, bootcamp) la decide quien pone el curso o
-- la búsqueda, no el formador: ya vive en "cursos" y en "busquedas", así que
-- deja de ser un dato del perfil profesional (docs/producto.md).

-- AlterTable
ALTER TABLE "perfiles_profesionales" DROP COLUMN "modalidades";
