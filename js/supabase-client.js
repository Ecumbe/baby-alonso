import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { CONFIG } from './config.js?v=20261219-1';

let supabase = null;

export function isSupabaseConfigured() {
  return (
    Boolean(CONFIG.SUPABASE_URL) &&
    Boolean(CONFIG.SUPABASE_ANON_KEY) &&
    !CONFIG.SUPABASE_URL.includes('TU-PROYECTO') &&
    !CONFIG.SUPABASE_ANON_KEY.includes('TU-SUPABASE-ANON-KEY')
  );
}

function getClient() {
  if (!isSupabaseConfigured()) return null;
  if (!supabase) {
    supabase = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
  }
  return supabase;
}

export function cleanFullName(raw) {
  return String(raw || '').trim().replace(/\s+/g, ' ');
}

export function normalizeGuestName(raw) {
  return cleanFullName(raw).toLowerCase();
}

/**
 * Valida que el invitado escriba obligatoriamente al menos 1 nombre y 1 apellido
 * (mínimo 2 palabras alfabéticas de al menos 2 letras cada una).
 */
export function validateFullName(raw) {
  const clean = cleanFullName(raw);
  const parts = clean ? clean.split(' ') : [];
  const wordRegex = /^[\p{L}'’-]{2,}$/u;
  const validWords = parts.filter((part) => wordRegex.test(part));

  if (parts.length < 2 || validWords.length < 2) {
    return {
      valid: false,
      cleanName: clean,
      error: 'Escribe al menos un nombre y un apellido (ej. Eduardo Cumbe).',
    };
  }

  return { valid: true, cleanName: clean };
}

/**
 * Busca si el nombre ya existe en Supabase.
 * - Si ya existe: NO inserta ni modifica nada, devuelve sus datos actuales.
 * - Si no existe: lo registra pendiente hasta que indique su asistencia.
 */
export async function findOrRegisterGuest(rawName) {
  const cleanName = cleanFullName(rawName);
  const normalized = normalizeGuestName(cleanName);
  const client = getClient();

  if (!client) {
    return {
      ok: true,
      offlineDemo: true,
      alreadyExists: false,
      guest: {
        id: null,
        nombre: cleanName,
        nombre_normalizado: normalized,
        asistira: null,
      },
    };
  }

  // 1. Verificar si ya existe
  const { data: existing, error: selectErr } = await client
    .from('invitados')
    .select('id, nombre, nombre_normalizado, asistira, acompanantes')
    .eq('nombre_normalizado', normalized)
    .maybeSingle();

  if (selectErr) {
    console.error('[Supabase] Error al consultar invitado:', selectErr);
    return { ok: false, error: selectErr };
  }

  if (existing) {
    return {
      ok: true,
      offlineDemo: false,
      alreadyExists: true,
      guest: existing,
    };
  }

  // 2. Insertar solo si no existía previamente
  const { data: inserted, error: insertErr } = await client
    .from('invitados')
    .insert([{ nombre: cleanName, asistira: null, acompanantes: 1 }])
    .select('id, nombre, nombre_normalizado, asistira, acompanantes')
    .single();

  if (insertErr) {
    // Si ocurrió inserción simultánea (código unique 23505), consultamos de nuevo
    if (insertErr.code === '23505') {
      const { data: retry } = await client
        .from('invitados')
        .select('id, nombre, nombre_normalizado, asistira, acompanantes')
        .eq('nombre_normalizado', normalized)
        .maybeSingle();
      if (retry) {
        return { ok: true, offlineDemo: false, alreadyExists: true, guest: retry };
      }
    }
    console.error('[Supabase] Error al registrar invitado:', insertErr);
    return { ok: false, error: insertErr };
  }

  return {
    ok: true,
    offlineDemo: false,
    alreadyExists: false,
    guest: inserted,
  };
}

/**
 * Actualiza el estado de asistencia en Supabase SOLO si cambió respecto al estado actual.
 */
export async function updateAttendanceStatus({ id, nombreNormalizado, currentAsistira, newAsistira }) {
  if (currentAsistira === newAsistira) {
    return { ok: true, unchanged: true };
  }

  const client = getClient();
  if (!client) {
    return {
      ok: true,
      offlineDemo: true,
      unchanged: false,
      asistira: newAsistira,
    };
  }

  const updateGuest = async (column, value) => client
    .from('invitados')
    .update({ asistira: newAsistira })
    .eq(column, value)
    .select('id, nombre, nombre_normalizado, asistira, acompanantes')
    .maybeSingle();

  let { data, error } = id
    ? await updateGuest('id', id)
    : await updateGuest('nombre_normalizado', nombreNormalizado);

  // El id de una sesión guardada puede quedar obsoleto si el registro se recreó.
  if (!error && !data && id && nombreNormalizado) {
    ({ data, error } = await updateGuest('nombre_normalizado', nombreNormalizado));
  }

  if (!error && !data) {
    error = { code: 'GUEST_NOT_FOUND', message: 'No existe un invitado asociado a esta sesión.' };
  }

  if (error) {
    console.error('[Supabase] Error al actualizar asistencia:', error);
    return { ok: false, error };
  }

  return { ok: true, offlineDemo: false, unchanged: false, guest: data };
}

/**
 * Guarda un mensaje o buenos deseos para el bebé en Supabase.
 */
export async function saveGuestWish({ nombre, mensaje }) {
  const client = getClient();

  if (!client) {
    return { ok: true, offlineDemo: true };
  }

  const { error } = await client
    .from('mensajes_bebe')
    .insert([{ nombre: cleanFullName(nombre), mensaje: mensaje.trim() }]);

  if (error) {
    console.error('[Supabase] Error al guardar mensaje:', error);
    return { ok: false, error };
  }

  return { ok: true, offlineDemo: false };
}

export async function fetchAdminRecords() {
  const client = getClient();
  if (!client) return { ok: false, error: new Error('Supabase no está configurado.') };

  const [guestsResult, wishesResult] = await Promise.all([
    client
      .from('invitados')
      .select('id, nombre, asistira, acompanantes, mensaje, created_at')
      .order('created_at', { ascending: false }),
    client
      .from('mensajes_bebe')
      .select('id, nombre, mensaje, created_at')
      .order('created_at', { ascending: false }),
  ]);

  if (guestsResult.error || wishesResult.error) {
    return { ok: false, error: guestsResult.error || wishesResult.error };
  }

  return {
    ok: true,
    guests: guestsResult.data || [],
    wishes: wishesResult.data || [],
  };
}
