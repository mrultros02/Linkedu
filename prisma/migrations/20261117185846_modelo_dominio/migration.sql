-- CreateEnum
CREATE TYPE "NivelHabilidad" AS ENUM ('BASICO', 'INTERMEDIO', 'AVANZADO', 'EXPERTO');

-- CreateEnum
CREATE TYPE "Modalidad" AS ENUM ('PRESENCIAL', 'ONLINE', 'BOOTCAMP');

-- CreateEnum
CREATE TYPE "Disponibilidad" AS ENUM ('DISPONIBLE', 'NO_DISPONIBLE');

-- CreateEnum
CREATE TYPE "VisibilidadPerfil" AS ENUM ('PRIVADO', 'SOLO_EMPRESAS_VERIFICADAS', 'PUBLICO');

-- CreateEnum
CREATE TYPE "RolCurso" AS ENUM ('IMPARTIDO', 'CREADO');

-- CreateEnum
CREATE TYPE "TipoPublicacion" AS ENUM ('TEXTO_IMAGEN', 'CURSO_NUEVO', 'BUSQUEDA_PUBLICADA', 'LOGRO_CERTIFICACION');

-- CreateEnum
CREATE TYPE "EstadoConexion" AS ENUM ('PENDIENTE', 'ACEPTADA', 'RECHAZADA');

-- CreateEnum
CREATE TYPE "EstadoAlianza" AS ENUM ('PENDIENTE', 'ACEPTADA', 'RECHAZADA');

-- CreateEnum
CREATE TYPE "EstadoBusqueda" AS ENUM ('ABIERTA', 'CERRADA');

-- CreateEnum
CREATE TYPE "EstadoPostulacion" AS ENUM ('ENVIADA', 'VISTA', 'ACEPTADA', 'RECHAZADA');

-- CreateTable
CREATE TABLE "perfiles_profesionales" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "titular" TEXT NOT NULL,
    "resumen" TEXT,
    "sectorId" TEXT NOT NULL,
    "ubicacion" TEXT,
    "foto" TEXT,
    "disponibilidad" "Disponibilidad" NOT NULL DEFAULT 'DISPONIBLE',
    "modalidades" "Modalidad"[],
    "visibilidad" "VisibilidadPerfil" NOT NULL DEFAULT 'PUBLICO',
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "perfiles_profesionales_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "habilidades" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "habilidades_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "habilidades_sectores" (
    "id" TEXT NOT NULL,
    "habilidadId" TEXT NOT NULL,
    "sectorId" TEXT NOT NULL,

    CONSTRAINT "habilidades_sectores_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "habilidades_profesionales" (
    "id" TEXT NOT NULL,
    "perfilProfesionalId" TEXT NOT NULL,
    "habilidadId" TEXT NOT NULL,
    "nivel" "NivelHabilidad" NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "habilidades_profesionales_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "certificaciones" (
    "id" TEXT NOT NULL,
    "perfilProfesionalId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "emisor" TEXT NOT NULL,
    "fechaObtencion" TIMESTAMP(3) NOT NULL,
    "fechaExpiracion" TIMESTAMP(3),
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "certificaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "empresas" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "web" TEXT NOT NULL,
    "logo" TEXT,
    "verificada" BOOLEAN NOT NULL DEFAULT false,
    "dominioVerificado" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "empresas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "empresas_sectores" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "sectorId" TEXT NOT NULL,

    CONSTRAINT "empresas_sectores_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cursos" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "sectorId" TEXT NOT NULL,
    "modalidad" "Modalidad" NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cursos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cursos_profesionales" (
    "id" TEXT NOT NULL,
    "cursoId" TEXT NOT NULL,
    "perfilProfesionalId" TEXT NOT NULL,
    "roles" "RolCurso"[],
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cursos_profesionales_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "publicaciones" (
    "id" TEXT NOT NULL,
    "autorId" TEXT NOT NULL,
    "tipo" "TipoPublicacion" NOT NULL,
    "sectorId" TEXT NOT NULL,
    "contenido" TEXT NOT NULL,
    "imagenUrl" TEXT,
    "cursoId" TEXT,
    "busquedaId" TEXT,
    "certificacionId" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "publicaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "me_gusta" (
    "id" TEXT NOT NULL,
    "publicacionId" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "me_gusta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "comentarios" (
    "id" TEXT NOT NULL,
    "publicacionId" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "contenido" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "comentarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conexiones" (
    "id" TEXT NOT NULL,
    "solicitanteId" TEXT NOT NULL,
    "receptorId" TEXT NOT NULL,
    "estado" "EstadoConexion" NOT NULL DEFAULT 'PENDIENTE',
    "parOrdenado" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "conexiones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "seguimientos_empresas" (
    "id" TEXT NOT NULL,
    "profesionalId" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "seguimientos_empresas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "seguimientos_entre_empresas" (
    "id" TEXT NOT NULL,
    "seguidoraId" TEXT NOT NULL,
    "seguidaId" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "seguimientos_entre_empresas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "alianzas" (
    "id" TEXT NOT NULL,
    "empresaAId" TEXT NOT NULL,
    "empresaBId" TEXT NOT NULL,
    "propuestaPorId" TEXT NOT NULL,
    "estado" "EstadoAlianza" NOT NULL DEFAULT 'PENDIENTE',
    "parOrdenado" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "alianzas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "busquedas" (
    "id" TEXT NOT NULL,
    "empresaId" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "sectorId" TEXT NOT NULL,
    "modalidad" "Modalidad",
    "estado" "EstadoBusqueda" NOT NULL DEFAULT 'ABIERTA',
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "busquedas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "busquedas_habilidades" (
    "id" TEXT NOT NULL,
    "busquedaId" TEXT NOT NULL,
    "habilidadId" TEXT NOT NULL,

    CONSTRAINT "busquedas_habilidades_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "postulaciones" (
    "id" TEXT NOT NULL,
    "busquedaId" TEXT NOT NULL,
    "perfilProfesionalId" TEXT NOT NULL,
    "estado" "EstadoPostulacion" NOT NULL DEFAULT 'ENVIADA',
    "mensaje" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "postulaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conversaciones" (
    "id" TEXT NOT NULL,
    "iniciadaPorId" TEXT NOT NULL,
    "iniciadaPorEmpresaId" TEXT,
    "cuentaParaLimite" BOOLEAN NOT NULL DEFAULT false,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ultimoMensajeEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conversaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "participantes_conversacion" (
    "id" TEXT NOT NULL,
    "conversacionId" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "participantes_conversacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mensajes" (
    "id" TEXT NOT NULL,
    "conversacionId" TEXT NOT NULL,
    "autorId" TEXT NOT NULL,
    "contenido" TEXT NOT NULL,
    "leidoEn" TIMESTAMP(3),
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mensajes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "visitas_perfil" (
    "id" TEXT NOT NULL,
    "visitanteId" TEXT NOT NULL,
    "perfilProfesionalId" TEXT,
    "empresaId" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "visitas_perfil_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "perfiles_profesionales_userId_key" ON "perfiles_profesionales"("userId");

-- CreateIndex
CREATE INDEX "perfiles_profesionales_sectorId_idx" ON "perfiles_profesionales"("sectorId");

-- CreateIndex
CREATE UNIQUE INDEX "habilidades_codigo_key" ON "habilidades"("codigo");

-- CreateIndex
CREATE INDEX "habilidades_sectores_sectorId_idx" ON "habilidades_sectores"("sectorId");

-- CreateIndex
CREATE UNIQUE INDEX "habilidades_sectores_habilidadId_sectorId_key" ON "habilidades_sectores"("habilidadId", "sectorId");

-- CreateIndex
CREATE INDEX "habilidades_profesionales_habilidadId_idx" ON "habilidades_profesionales"("habilidadId");

-- CreateIndex
CREATE UNIQUE INDEX "habilidades_profesionales_perfilProfesionalId_habilidadId_key" ON "habilidades_profesionales"("perfilProfesionalId", "habilidadId");

-- CreateIndex
CREATE INDEX "certificaciones_perfilProfesionalId_idx" ON "certificaciones"("perfilProfesionalId");

-- CreateIndex
CREATE UNIQUE INDEX "empresas_userId_key" ON "empresas"("userId");

-- CreateIndex
CREATE INDEX "empresas_sectores_sectorId_idx" ON "empresas_sectores"("sectorId");

-- CreateIndex
CREATE UNIQUE INDEX "empresas_sectores_empresaId_sectorId_key" ON "empresas_sectores"("empresaId", "sectorId");

-- CreateIndex
CREATE INDEX "cursos_empresaId_idx" ON "cursos"("empresaId");

-- CreateIndex
CREATE INDEX "cursos_sectorId_idx" ON "cursos"("sectorId");

-- CreateIndex
CREATE INDEX "cursos_profesionales_perfilProfesionalId_idx" ON "cursos_profesionales"("perfilProfesionalId");

-- CreateIndex
CREATE UNIQUE INDEX "cursos_profesionales_cursoId_perfilProfesionalId_key" ON "cursos_profesionales"("cursoId", "perfilProfesionalId");

-- CreateIndex
CREATE INDEX "publicaciones_autorId_idx" ON "publicaciones"("autorId");

-- CreateIndex
CREATE INDEX "publicaciones_sectorId_idx" ON "publicaciones"("sectorId");

-- CreateIndex
CREATE INDEX "publicaciones_tipo_idx" ON "publicaciones"("tipo");

-- CreateIndex
CREATE INDEX "publicaciones_creadoEn_idx" ON "publicaciones"("creadoEn");

-- CreateIndex
CREATE INDEX "publicaciones_cursoId_idx" ON "publicaciones"("cursoId");

-- CreateIndex
CREATE INDEX "publicaciones_busquedaId_idx" ON "publicaciones"("busquedaId");

-- CreateIndex
CREATE INDEX "publicaciones_certificacionId_idx" ON "publicaciones"("certificacionId");

-- CreateIndex
CREATE INDEX "me_gusta_usuarioId_idx" ON "me_gusta"("usuarioId");

-- CreateIndex
CREATE UNIQUE INDEX "me_gusta_publicacionId_usuarioId_key" ON "me_gusta"("publicacionId", "usuarioId");

-- CreateIndex
CREATE INDEX "comentarios_publicacionId_creadoEn_idx" ON "comentarios"("publicacionId", "creadoEn");

-- CreateIndex
CREATE INDEX "comentarios_usuarioId_idx" ON "comentarios"("usuarioId");

-- CreateIndex
CREATE UNIQUE INDEX "conexiones_parOrdenado_key" ON "conexiones"("parOrdenado");

-- CreateIndex
CREATE INDEX "conexiones_solicitanteId_idx" ON "conexiones"("solicitanteId");

-- CreateIndex
CREATE INDEX "conexiones_receptorId_idx" ON "conexiones"("receptorId");

-- CreateIndex
CREATE INDEX "seguimientos_empresas_empresaId_idx" ON "seguimientos_empresas"("empresaId");

-- CreateIndex
CREATE UNIQUE INDEX "seguimientos_empresas_profesionalId_empresaId_key" ON "seguimientos_empresas"("profesionalId", "empresaId");

-- CreateIndex
CREATE INDEX "seguimientos_entre_empresas_seguidaId_idx" ON "seguimientos_entre_empresas"("seguidaId");

-- CreateIndex
CREATE UNIQUE INDEX "seguimientos_entre_empresas_seguidoraId_seguidaId_key" ON "seguimientos_entre_empresas"("seguidoraId", "seguidaId");

-- CreateIndex
CREATE UNIQUE INDEX "alianzas_parOrdenado_key" ON "alianzas"("parOrdenado");

-- CreateIndex
CREATE INDEX "alianzas_empresaAId_idx" ON "alianzas"("empresaAId");

-- CreateIndex
CREATE INDEX "alianzas_empresaBId_idx" ON "alianzas"("empresaBId");

-- CreateIndex
CREATE INDEX "busquedas_empresaId_idx" ON "busquedas"("empresaId");

-- CreateIndex
CREATE INDEX "busquedas_sectorId_idx" ON "busquedas"("sectorId");

-- CreateIndex
CREATE INDEX "busquedas_estado_idx" ON "busquedas"("estado");

-- CreateIndex
CREATE INDEX "busquedas_habilidades_habilidadId_idx" ON "busquedas_habilidades"("habilidadId");

-- CreateIndex
CREATE UNIQUE INDEX "busquedas_habilidades_busquedaId_habilidadId_key" ON "busquedas_habilidades"("busquedaId", "habilidadId");

-- CreateIndex
CREATE INDEX "postulaciones_perfilProfesionalId_idx" ON "postulaciones"("perfilProfesionalId");

-- CreateIndex
CREATE UNIQUE INDEX "postulaciones_busquedaId_perfilProfesionalId_key" ON "postulaciones"("busquedaId", "perfilProfesionalId");

-- CreateIndex
CREATE INDEX "conversaciones_iniciadaPorEmpresaId_creadoEn_idx" ON "conversaciones"("iniciadaPorEmpresaId", "creadoEn");

-- CreateIndex
CREATE INDEX "conversaciones_ultimoMensajeEn_idx" ON "conversaciones"("ultimoMensajeEn");

-- CreateIndex
CREATE INDEX "participantes_conversacion_usuarioId_idx" ON "participantes_conversacion"("usuarioId");

-- CreateIndex
CREATE UNIQUE INDEX "participantes_conversacion_conversacionId_usuarioId_key" ON "participantes_conversacion"("conversacionId", "usuarioId");

-- CreateIndex
CREATE INDEX "mensajes_conversacionId_creadoEn_idx" ON "mensajes"("conversacionId", "creadoEn");

-- CreateIndex
CREATE INDEX "mensajes_autorId_idx" ON "mensajes"("autorId");

-- CreateIndex
CREATE INDEX "visitas_perfil_perfilProfesionalId_creadoEn_idx" ON "visitas_perfil"("perfilProfesionalId", "creadoEn");

-- CreateIndex
CREATE INDEX "visitas_perfil_empresaId_creadoEn_idx" ON "visitas_perfil"("empresaId", "creadoEn");

-- CreateIndex
CREATE INDEX "visitas_perfil_visitanteId_idx" ON "visitas_perfil"("visitanteId");

-- AddForeignKey
ALTER TABLE "perfiles_profesionales" ADD CONSTRAINT "perfiles_profesionales_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "perfiles_profesionales" ADD CONSTRAINT "perfiles_profesionales_sectorId_fkey" FOREIGN KEY ("sectorId") REFERENCES "sectores"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "habilidades_sectores" ADD CONSTRAINT "habilidades_sectores_habilidadId_fkey" FOREIGN KEY ("habilidadId") REFERENCES "habilidades"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "habilidades_sectores" ADD CONSTRAINT "habilidades_sectores_sectorId_fkey" FOREIGN KEY ("sectorId") REFERENCES "sectores"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "habilidades_profesionales" ADD CONSTRAINT "habilidades_profesionales_perfilProfesionalId_fkey" FOREIGN KEY ("perfilProfesionalId") REFERENCES "perfiles_profesionales"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "habilidades_profesionales" ADD CONSTRAINT "habilidades_profesionales_habilidadId_fkey" FOREIGN KEY ("habilidadId") REFERENCES "habilidades"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "certificaciones" ADD CONSTRAINT "certificaciones_perfilProfesionalId_fkey" FOREIGN KEY ("perfilProfesionalId") REFERENCES "perfiles_profesionales"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "empresas" ADD CONSTRAINT "empresas_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "empresas_sectores" ADD CONSTRAINT "empresas_sectores_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "empresas_sectores" ADD CONSTRAINT "empresas_sectores_sectorId_fkey" FOREIGN KEY ("sectorId") REFERENCES "sectores"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cursos" ADD CONSTRAINT "cursos_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cursos" ADD CONSTRAINT "cursos_sectorId_fkey" FOREIGN KEY ("sectorId") REFERENCES "sectores"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cursos_profesionales" ADD CONSTRAINT "cursos_profesionales_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "cursos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cursos_profesionales" ADD CONSTRAINT "cursos_profesionales_perfilProfesionalId_fkey" FOREIGN KEY ("perfilProfesionalId") REFERENCES "perfiles_profesionales"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "publicaciones" ADD CONSTRAINT "publicaciones_autorId_fkey" FOREIGN KEY ("autorId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "publicaciones" ADD CONSTRAINT "publicaciones_sectorId_fkey" FOREIGN KEY ("sectorId") REFERENCES "sectores"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "publicaciones" ADD CONSTRAINT "publicaciones_cursoId_fkey" FOREIGN KEY ("cursoId") REFERENCES "cursos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "publicaciones" ADD CONSTRAINT "publicaciones_busquedaId_fkey" FOREIGN KEY ("busquedaId") REFERENCES "busquedas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "publicaciones" ADD CONSTRAINT "publicaciones_certificacionId_fkey" FOREIGN KEY ("certificacionId") REFERENCES "certificaciones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "me_gusta" ADD CONSTRAINT "me_gusta_publicacionId_fkey" FOREIGN KEY ("publicacionId") REFERENCES "publicaciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "me_gusta" ADD CONSTRAINT "me_gusta_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comentarios" ADD CONSTRAINT "comentarios_publicacionId_fkey" FOREIGN KEY ("publicacionId") REFERENCES "publicaciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comentarios" ADD CONSTRAINT "comentarios_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conexiones" ADD CONSTRAINT "conexiones_solicitanteId_fkey" FOREIGN KEY ("solicitanteId") REFERENCES "perfiles_profesionales"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conexiones" ADD CONSTRAINT "conexiones_receptorId_fkey" FOREIGN KEY ("receptorId") REFERENCES "perfiles_profesionales"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "seguimientos_empresas" ADD CONSTRAINT "seguimientos_empresas_profesionalId_fkey" FOREIGN KEY ("profesionalId") REFERENCES "perfiles_profesionales"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "seguimientos_empresas" ADD CONSTRAINT "seguimientos_empresas_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "seguimientos_entre_empresas" ADD CONSTRAINT "seguimientos_entre_empresas_seguidoraId_fkey" FOREIGN KEY ("seguidoraId") REFERENCES "empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "seguimientos_entre_empresas" ADD CONSTRAINT "seguimientos_entre_empresas_seguidaId_fkey" FOREIGN KEY ("seguidaId") REFERENCES "empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alianzas" ADD CONSTRAINT "alianzas_empresaAId_fkey" FOREIGN KEY ("empresaAId") REFERENCES "empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alianzas" ADD CONSTRAINT "alianzas_empresaBId_fkey" FOREIGN KEY ("empresaBId") REFERENCES "empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alianzas" ADD CONSTRAINT "alianzas_propuestaPorId_fkey" FOREIGN KEY ("propuestaPorId") REFERENCES "empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "busquedas" ADD CONSTRAINT "busquedas_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "busquedas" ADD CONSTRAINT "busquedas_sectorId_fkey" FOREIGN KEY ("sectorId") REFERENCES "sectores"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "busquedas_habilidades" ADD CONSTRAINT "busquedas_habilidades_busquedaId_fkey" FOREIGN KEY ("busquedaId") REFERENCES "busquedas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "busquedas_habilidades" ADD CONSTRAINT "busquedas_habilidades_habilidadId_fkey" FOREIGN KEY ("habilidadId") REFERENCES "habilidades"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "postulaciones" ADD CONSTRAINT "postulaciones_busquedaId_fkey" FOREIGN KEY ("busquedaId") REFERENCES "busquedas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "postulaciones" ADD CONSTRAINT "postulaciones_perfilProfesionalId_fkey" FOREIGN KEY ("perfilProfesionalId") REFERENCES "perfiles_profesionales"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conversaciones" ADD CONSTRAINT "conversaciones_iniciadaPorId_fkey" FOREIGN KEY ("iniciadaPorId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conversaciones" ADD CONSTRAINT "conversaciones_iniciadaPorEmpresaId_fkey" FOREIGN KEY ("iniciadaPorEmpresaId") REFERENCES "empresas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participantes_conversacion" ADD CONSTRAINT "participantes_conversacion_conversacionId_fkey" FOREIGN KEY ("conversacionId") REFERENCES "conversaciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "participantes_conversacion" ADD CONSTRAINT "participantes_conversacion_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mensajes" ADD CONSTRAINT "mensajes_conversacionId_fkey" FOREIGN KEY ("conversacionId") REFERENCES "conversaciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mensajes" ADD CONSTRAINT "mensajes_autorId_fkey" FOREIGN KEY ("autorId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visitas_perfil" ADD CONSTRAINT "visitas_perfil_visitanteId_fkey" FOREIGN KEY ("visitanteId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visitas_perfil" ADD CONSTRAINT "visitas_perfil_perfilProfesionalId_fkey" FOREIGN KEY ("perfilProfesionalId") REFERENCES "perfiles_profesionales"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "visitas_perfil" ADD CONSTRAINT "visitas_perfil_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "empresas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
