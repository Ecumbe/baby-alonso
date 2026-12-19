-- ============================================================================
-- ESQUEMA DE BASE DE DATOS EN SUPABASE - BABY SHOWER WINNIE POOH BABY (Allonso)
-- Aplicado en el proyecto Supabase `inv` (jcxhadjnmyphnnxufmny)
-- ============================================================================

-- 1. Tabla de confirmación de asistencia (nombre único normalizado + estado)
CREATE TABLE IF NOT EXISTS public.invitados (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL CHECK (char_length(trim(nombre)) >= 3),
  nombre_normalizado TEXT GENERATED ALWAYS AS (
    lower(trim(regexp_replace(nombre, '\s+', ' ', 'g')))
  ) STORED,
  asistira BOOLEAN DEFAULT NULL,
  acompanantes INTEGER NOT NULL DEFAULT 1 CHECK (acompanantes >= 0 AND acompanantes <= 20),
  mensaje TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_invitados_nombre_normalizado
  ON public.invitados (nombre_normalizado);

-- Permite que una invitación nueva quede pendiente hasta que la persona responda.
ALTER TABLE public.invitados ALTER COLUMN asistira DROP NOT NULL;
ALTER TABLE public.invitados ALTER COLUMN asistira DROP DEFAULT;
ALTER TABLE public.invitados ALTER COLUMN asistira SET DEFAULT NULL;

-- 2. Tabla de buenos deseos para el bebé
CREATE TABLE IF NOT EXISTS public.mensajes_bebe (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL CHECK (char_length(trim(nombre)) >= 2),
  mensaje TEXT NOT NULL CHECK (char_length(trim(mensaje)) >= 2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_invitados_created_at
  ON public.invitados (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_mensajes_bebe_created_at
  ON public.mensajes_bebe (created_at DESC);

-- 3. Activar Row Level Security (RLS)
ALTER TABLE public.invitados ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mensajes_bebe ENABLE ROW LEVEL SECURITY;

-- 4. Permisos explícitos para la Data API
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.invitados TO anon, authenticated;
GRANT SELECT, INSERT ON TABLE public.mensajes_bebe TO anon, authenticated;

-- 5. Políticas RLS
-- Solo permite registrar si escribió nombre y apellido (mínimo 2 palabras)
DROP POLICY IF EXISTS "Permitir insertar asistencia publica" ON public.invitados;
CREATE POLICY "Permitir insertar asistencia publica"
  ON public.invitados
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(trim(nombre)) >= 3
    AND trim(nombre) ~ '\S+\s+\S+'
  );

DROP POLICY IF EXISTS "Permitir consultar invitado por nombre" ON public.invitados;
CREATE POLICY "Permitir consultar invitado por nombre"
  ON public.invitados
  FOR SELECT
  TO anon, authenticated
  USING (char_length(nombre_normalizado) >= 3);

DROP POLICY IF EXISTS "Permitir actualizar estado de asistencia" ON public.invitados;
CREATE POLICY "Permitir actualizar estado de asistencia"
  ON public.invitados
  FOR UPDATE
  TO anon, authenticated
  USING (char_length(nombre_normalizado) >= 3)
  WITH CHECK (
    char_length(trim(nombre)) >= 3
    AND trim(nombre) ~ '\S+\s+\S+'
  );

DROP POLICY IF EXISTS "Permitir insertar mensajes publicos" ON public.mensajes_bebe;
CREATE POLICY "Permitir insertar mensajes publicos"
  ON public.mensajes_bebe
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (char_length(trim(nombre)) >= 2 AND char_length(trim(mensaje)) >= 2);

DROP POLICY IF EXISTS "Permitir consultar mensajes para reporte" ON public.mensajes_bebe;
CREATE POLICY "Permitir consultar mensajes para reporte"
  ON public.mensajes_bebe
  FOR SELECT
  TO anon, authenticated
  USING (true);
