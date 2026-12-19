-- Ejecuta este archivo una sola vez en Supabase SQL Editor.
-- Conserva las respuestas existentes; las nuevas invitaciones quedan pendientes.
ALTER TABLE public.invitados ALTER COLUMN asistira DROP NOT NULL;
ALTER TABLE public.invitados ALTER COLUMN asistira DROP DEFAULT;
ALTER TABLE public.invitados ALTER COLUMN asistira SET DEFAULT NULL;

-- El usuario pidió reiniciar todas las respuestas, conservando los invitados y sus mensajes.
UPDATE public.invitados SET asistira = NULL WHERE asistira IS NOT NULL;

-- Habilita la consulta de mensajes desde el reporte de administración.
-- Con el acceso de administrador solo por nombre, este SELECT no es privado.
GRANT SELECT ON TABLE public.mensajes_bebe TO anon, authenticated;
DROP POLICY IF EXISTS "Permitir consultar mensajes para reporte" ON public.mensajes_bebe;
CREATE POLICY "Permitir consultar mensajes para reporte"
  ON public.mensajes_bebe
  FOR SELECT
  TO anon, authenticated
  USING (true);
