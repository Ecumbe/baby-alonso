import { CONFIG } from './config.js?v=20261219-1';
import {
  findOrRegisterGuest,
  updateAttendanceStatus,
  validateFullName,
} from './supabase-client.js?v=20261219-2';

const SESSION_KEY = 'pooh_allonso_guest_session';

function getSavedSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.nombre ? parsed : null;
  } catch {
    return null;
  }
}

function saveSession(guest) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(guest));
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

/**
 * Dibuja el nombre letra por letra con efecto pincel/trazo progresivo.
 */
function drawNameLetterByLetter(el, text, stepMs = 135) {
  return new Promise((resolve) => {
    if (!el) {
      resolve();
      return;
    }
    el.classList.remove('is-bobbing');
    el.innerHTML = '';
    const chars = Array.from(text);

    chars.forEach((ch, idx) => {
      const span = document.createElement('span');
      span.className = 'draw-letter';
      span.style.animationDelay = `${idx * stepMs}ms`;
      span.style.setProperty('--bob-delay', `${idx * 110}ms`);
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      el.appendChild(span);
    });

    const totalDuration = chars.length * stepMs + 480;
    setTimeout(() => {
      // Al terminar de aparecer, cada letra inicia su ligera animación subiendo y bajando
      el.classList.add('is-bobbing');
      resolve();
    }, totalDuration);
  });
}

/**
 * Escribe texto letra por letra mientras corre la animación de bienvenida.
 */
function typeText(el, text, charDelayMs) {
  return new Promise((resolve) => {
    if (!el) {
      resolve();
      return;
    }
    el.textContent = '';
    el.classList.add('is-typing');
    let i = 0;

    const timer = setInterval(() => {
      el.textContent += text.charAt(i);
      i += 1;
      if (i >= text.length) {
        clearInterval(timer);
        el.classList.remove('is-typing');
        resolve();
      }
    }, charDelayMs);
  });
}

function setupWelcomeParallax(welcomeScreen, parallaxSlot) {
  if (!welcomeScreen || !parallaxSlot) return;

  welcomeScreen.addEventListener('pointermove', (e) => {
    if (!welcomeScreen.classList.contains('is-parallax-ready')) return;
    const rect = welcomeScreen.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    parallaxSlot.style.setProperty('--px', `${(relX * -16).toFixed(1)}px`);
    parallaxSlot.style.setProperty('--py', `${(relY * -12).toFixed(1)}px`);
  });
}

function waitForWelcomeImages(welcomeScreen, timeoutMs = 1200) {
  if (!welcomeScreen) return Promise.resolve();
  const imgs = Array.from(welcomeScreen.querySelectorAll('img'));
  if (!imgs.length) return Promise.resolve();

  const loaders = imgs.map(
    (img) =>
      new Promise((resolve) => {
        if (img.complete) {
          resolve();
          return;
        }
        img.addEventListener('load', resolve, { once: true });
        img.addEventListener('error', resolve, { once: true });
      })
  );

  return Promise.race([
    Promise.all(loaders),
    new Promise((resolve) => setTimeout(resolve, timeoutMs)),
  ]);
}

export function initWelcomeFlow({ onEnterInvitation }) {
  const welcomeScreen = document.getElementById('welcome-screen');
  const parallaxSlot = document.getElementById('welcome-parallax-slot');
  const twLine1 = document.getElementById('tw-line-1');
  const twLine2 = document.getElementById('tw-line-2');
  const btnOpen = document.getElementById('btn-open-invitation');

  const nameGate = document.getElementById('name-gate');
  const gateForm = document.getElementById('rsvp-gate-form');
  const guestNameInput = document.getElementById('guest-name');
  const feedbackEl = document.getElementById('gate-feedback');
  const submitBtn = document.getElementById('btn-submit-gate');

  const invitationMain = document.getElementById('invitation-main');
  const statusSummary = document.getElementById('rsvp-status-summary');
  const btnStatusYes = document.getElementById('btn-status-yes');
  const btnStatusNo = document.getElementById('btn-status-no');
  const statusFeedback = document.getElementById('status-feedback');
  const btnLogout = document.getElementById('btn-logout');
  const btnAdminOpen = document.getElementById('btn-admin-open');

  // La sesión persiste al recargar; solo el botón "salir" la elimina.
  let currentGuest = getSavedSession();

  function renderAttendanceStatus(asistira) {
    const status = asistira === true ? true : asistira === false ? false : null;
    if (statusSummary) {
      statusSummary.textContent = status === true
        ? 'Estado actual: ¡Sí, asistiré! 🎈'
        : status === false
          ? 'Estado actual: No podré asistir 💛'
          : 'Selecciona si asistirás al baby shower.';
    }
    btnStatusYes?.classList.toggle('is-active', status === true);
    btnStatusNo?.classList.toggle('is-active', status === false);
    btnStatusYes?.setAttribute('aria-pressed', String(status === true));
    btnStatusNo?.setAttribute('aria-pressed', String(status === false));
  }

  function showInvitation(guest) {
    currentGuest = guest;
    saveSession(guest);
    welcomeScreen?.classList.add('is-hidden');
    nameGate?.classList.add('is-hidden');
    invitationMain?.classList.remove('is-hidden');
    invitationMain?.classList.add('is-entering');
    btnAdminOpen?.classList.toggle('is-hidden', !guest.admin);
    const attendanceControls = document.querySelector('.status-switch-row');
    attendanceControls?.classList.toggle('is-hidden', Boolean(guest.admin));
    if (guest.admin && statusSummary) {
      statusSummary.textContent = 'La sesión de administrador no tiene una asistencia asociada.';
    } else {
      renderAttendanceStatus(guest.asistira);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    onEnterInvitation?.(guest);
  }

  function showNameGate() {
    welcomeScreen?.classList.add('is-hidden');
    invitationMain?.classList.add('is-hidden');
    btnAdminOpen?.classList.add('is-hidden');
    nameGate?.classList.remove('is-hidden');
    nameGate?.classList.add('is-entering');
    setFeedback(feedbackEl, '', '');
    if (guestNameInput) {
      guestNameInput.value = '';
      guestNameInput.focus();
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function showWelcomeScreen() {
    invitationMain?.classList.add('is-hidden');
    nameGate?.classList.add('is-hidden');
    if (twLine1) {
      twLine1.classList.remove('is-bobbing');
      twLine1.innerHTML = '';
    }
    if (twLine2) {
      twLine2.classList.remove('is-typing');
      twLine2.textContent = '';
    }
    btnOpen?.classList.remove('is-revealed');
    welcomeScreen?.classList.remove('is-hidden', 'is-leaving', 'is-animating', 'is-parallax-ready');
    window.scrollTo({ top: 0, behavior: 'instant' });
    runWelcomeSequence();
  }

  async function runWelcomeSequence() {
    setupWelcomeParallax(welcomeScreen, parallaxSlot);
    await waitForWelcomeImages(welcomeScreen);

    // Dispara en el siguiente frame para garantizar que las animaciones CSS corran desde 0%
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        welcomeScreen?.classList.add('is-animating');
      });
    });

    // Habilita el parallax interactivo cuando termine de subir la imagen
    setTimeout(() => {
      welcomeScreen?.classList.add('is-parallax-ready');
    }, 1900);

    const line1 = CONFIG.EVENT.welcomeLine1 || 'Allonso';
    const line2 = CONFIG.EVENT.welcomeLine2 || 'está por llegar';

    await new Promise((r) => setTimeout(r, 450));
    await Promise.all([
      drawNameLetterByLetter(twLine1, line1, 140),
      drawNameLetterByLetter(twLine2, line2, 45),
    ]);
    await new Promise((r) => setTimeout(r, 220));
    btnOpen?.classList.add('is-revealed');
  }

  // Regla 8: Si ya inició sesión / ingresó sus datos, pasa directo a la invitación
  if (currentGuest) {
    showInvitation(currentGuest);
  } else {
    runWelcomeSequence();
  }

  // Al pulsar el botón de bienvenida, desaparece con animación y abre el modal del nombre
  btnOpen?.addEventListener('click', () => {
    if (!welcomeScreen) return;
    welcomeScreen.classList.add('is-leaving');

    let done = false;
    const goToGate = () => {
      if (done) return;
      done = true;
      welcomeScreen.classList.remove('is-leaving');
      showNameGate();
    };

    welcomeScreen.addEventListener('animationend', (event) => {
      if (event.target === welcomeScreen) goToGate();
    }, { once: true });
    setTimeout(goToGate, 520);
  });

  // Reglas 6 y 9: Mínimo nombre y apellido; si ya existe en Supabase no duplica ni modifica
  gateForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const enteredName = String(guestNameInput?.value || '').trim().replace(/\s+/g, ' ');
    if (enteredName.toLocaleLowerCase('es') === 'administrador') {
      showInvitation({
        id: null,
        nombre: 'Administrador',
        nombre_normalizado: 'administrador',
        asistira: null,
        acompanantes: 0,
        admin: true,
      });
      return;
    }

    const validation = validateFullName(enteredName);

    if (!validation.valid) {
      setFeedback(feedbackEl, validation.error, 'error');
      guestNameInput?.focus();
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    gateForm?.classList.add('is-verifying');
    setFeedback(feedbackEl, 'Verificando...', 'loading');

    const result = await findOrRegisterGuest(validation.cleanName);

    if (submitBtn) submitBtn.disabled = false;
    gateForm?.classList.remove('is-verifying');

    if (!result.ok || !result.guest) {
      setFeedback(
        feedbackEl,
        'No se pudo conectar con Supabase. Intenta nuevamente.',
        'error'
      );
      return;
    }

    showInvitation(result.guest);
  });

  // Cambio de estado dentro de la invitación (solo actualiza Supabase si realmente cambió)
  async function handleStatusChange(newAsistira) {
    if (!currentGuest) return;
    const nextStatus = currentGuest.asistira === newAsistira ? null : newAsistira;
    if (currentGuest.asistira === nextStatus) return;

    if (btnStatusYes) btnStatusYes.disabled = true;
    if (btnStatusNo) btnStatusNo.disabled = true;
    setFeedback(statusFeedback, 'Actualizando tu estado...', '');

    const res = await updateAttendanceStatus({
      id: currentGuest.id,
      nombreNormalizado: currentGuest.nombre_normalizado,
      currentAsistira: currentGuest.asistira,
      newAsistira: nextStatus,
    });

    if (btnStatusYes) btnStatusYes.disabled = false;
    if (btnStatusNo) btnStatusNo.disabled = false;

    if (!res.ok) {
      const nullNotAllowed = nextStatus === null && res.error?.code === '23502';
      const errorText = nullNotAllowed
        ? 'Aplica la migración de asistencia en Supabase para poder quitar una respuesta.'
        : res.error?.code === 'GUEST_NOT_FOUND'
          ? 'No encontramos este registro. Presiona salir y vuelve a ingresar tu nombre.'
          : res.error?.code === '42501'
            ? 'Supabase bloqueó la actualización. Revisa el permiso UPDATE y su política RLS para invitados.'
            : `No se pudo actualizar en Supabase${res.error?.code ? ` (${res.error.code})` : ''}.`;
      setFeedback(
        statusFeedback,
        errorText,
        'error'
      );
      return;
    }

    currentGuest = res.guest
      ? res.guest
      : { ...currentGuest, asistira: nextStatus };
    saveSession(currentGuest);
    renderAttendanceStatus(currentGuest.asistira);
    if (nextStatus !== null) {
      showAttendanceEffect(nextStatus);
    }
    setFeedback(statusFeedback, '', '');
  }

  btnStatusYes?.addEventListener('click', () => handleStatusChange(true));
  btnStatusNo?.addEventListener('click', () => handleStatusChange(false));

  btnAdminOpen?.addEventListener('click', () => {
    if (currentGuest?.admin) window.open('admin.html', '_blank', 'noopener');
  });

  // Regla 9: Botón pequeño "salir" al final de la invitación -> regresa a la pantalla de bienvenida
  btnLogout?.addEventListener('click', () => {
    clearSession();
    currentGuest = null;
    setFeedback(statusFeedback, '', '');
    showWelcomeScreen();
  });
}

function setFeedback(el, text, type) {
  if (!el) return;
  el.textContent = text;
  el.classList.remove('is-success', 'is-error', 'is-loading');
  if (type === 'success') el.classList.add('is-success');
  if (type === 'error') el.classList.add('is-error');
  if (type === 'loading') el.classList.add('is-loading');
}

function showAttendanceEffect(attends) {
  document.querySelector('.attendance-confetti-layer, .attendance-sad-overlay')?.remove();

  if (attends) {
    const layer = document.createElement('div');
    layer.className = 'attendance-confetti-layer';
    layer.setAttribute('aria-hidden', 'true');
    const colors = ['#f5c84c', '#ee7893', '#7bb9d2', '#91b984', '#b39ad5'];

    for (let i = 0; i < 96; i += 1) {
      const piece = document.createElement('span');
      piece.className = 'attendance-confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.setProperty('--confetti-color', colors[i % colors.length]);
      piece.style.setProperty('--confetti-delay', `${Math.random() * 0.9}s`);
      piece.style.setProperty('--confetti-duration', `${2.4 + Math.random() * 1.8}s`);
      piece.style.setProperty('--confetti-drift', `${Math.round(Math.random() * 150 - 75)}px`);
      layer.appendChild(piece);
    }

    document.body.appendChild(layer);
    window.setTimeout(() => layer.remove(), 5200);
    return;
  }

  const overlay = document.createElement('div');
  overlay.className = 'attendance-sad-overlay';
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-label', 'Respuesta: no podrá asistir');
  overlay.textContent = '😢';
  document.body.appendChild(overlay);
  window.setTimeout(() => overlay.remove(), 2200);
}
