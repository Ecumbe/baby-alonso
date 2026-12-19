import { CONFIG } from './config.js?v=20261218-10';
import { initWelcomeFlow } from './welcome.js?v=20261218-9';
import { initScrollAnimations, refreshScrollAnimations } from './scroll-animations.js?v=20261218-9';
import { initDebugCoords } from './debug-coords.js?v=20261218-9';
import { saveGuestWish } from './supabase-client.js?v=20261218-9';
import { initBeeFlight } from './bee-flight.js?v=20261218-9';

function applyEventContent() {
  const { EVENT } = CONFIG;
  setText('baby-name-title', EVENT.babyName);
  setText('hero-invitation-message', EVENT.heroMessage);
  setText('parents-subtitle', EVENT.parents);
  setText('event-date-text', EVENT.dateLabel);
  setText('event-time-text', EVENT.timeLabel);
  setText('event-place-text', EVENT.placeName);
  setText('event-address-text', EVENT.address);

  const mapLink = document.getElementById('event-map-link');
  if (mapLink && EVENT.mapUrl) {
    mapLink.href = EVENT.mapUrl;
  }
}

function hydratePngSlots() {
  Object.entries(CONFIG.PNG_ASSETS).forEach(([slotId, src]) => {
    if (!src) return;
    const slotEl = document.querySelector(`[data-png-slot="${slotId}"]`);
    if (!slotEl) return;

    const img = document.createElement('img');
    img.src = src;
    img.alt = '';
    img.loading =
      slotId.startsWith('welcome-') ||
      slotId === 'hero-deco-top' ||
      slotId === 'countdown-honey' ||
      slotId === 'countdown-bee'
        ? 'eager'
        : 'lazy';
    // Si aún no colocaste el archivo en la carpeta, se oculta sin errores
    img.addEventListener('error', () => {
      img.remove();
    });
    slotEl.appendChild(img);
  });
}

function initCountdown() {
  const targetTime = new Date(CONFIG.EVENT.dateISO).getTime();
  if (Number.isNaN(targetTime)) return;

  function tick() {
    const now = Date.now();
    const diff = Math.max(0, targetTime - now);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    setText('cd-days', String(days).padStart(2, '0'));
    setText('cd-hours', String(hours).padStart(2, '0'));
    setText('cd-mins', String(mins).padStart(2, '0'));
    setText('cd-secs', String(secs).padStart(2, '0'));
  }

  tick();
  setInterval(tick, 1000);
}

function initWishForm() {
  const form = document.getElementById('wish-form');
  const nameInput = document.getElementById('wish-name');
  const msgInput = document.getElementById('wish-message');
  const feedback = document.getElementById('wish-feedback');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nombre = nameInput?.value.trim() || '';
    const mensaje = msgInput?.value.trim() || '';

    if (nombre.length < 2 || mensaje.length < 2) {
      if (feedback) {
        feedback.textContent = 'Escribe tu nombre y un mensaje para Alonso Benjamín.';
        feedback.className = 'form-feedback is-error';
      }
      return;
    }

    const res = await saveGuestWish({ nombre, mensaje });
    if (feedback) {
      if (res.ok) {
        feedback.textContent = '¡Tu mensaje quedó guardado con mucho amor!';
        feedback.className = 'form-feedback is-success';
        msgInput.value = '';
      } else {
        feedback.textContent = 'No se pudo enviar el mensaje. Revisa Supabase.';
        feedback.className = 'form-feedback is-error';
      }
    }
  });
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el && value) el.textContent = value;
}

function animateHeroBabyName(stepMs = 140) {
  const title = document.getElementById('baby-name-title');
  if (!title) return;

  const name = title.textContent.trim();
  title.classList.remove('is-bobbing');
  title.replaceChildren();
  Array.from(name).forEach((character, index) => {
    const letter = document.createElement('span');
    letter.className = 'draw-letter';
    letter.style.animationDelay = `${index * stepMs}ms`;
    letter.style.setProperty('--bob-delay', `${index * 110}ms`);
    letter.textContent = character === ' ' ? '\u00A0' : character;
    title.appendChild(letter);
  });

  window.setTimeout(() => title.classList.add('is-bobbing'), Array.from(name).length * stepMs + 480);
}

function initHeroBalloonScroll() {
  const hero = document.getElementById('sec-hero');
  const balloons = hero?.querySelector('.hero-balloon-slot');
  if (!hero || !balloons) return () => {};

  let frame = null;
  const updateScale = () => {
    frame = null;
    const heroHeight = hero.offsetHeight;
    if (!heroHeight) {
      balloons.style.setProperty('--hero-balloon-scale', '1');
      return;
    }
    const heroTop = hero.getBoundingClientRect().top;
    const progress = Math.min(1, Math.max(0, -heroTop / heroHeight));
    const scale = 1 - progress * 0.65;
    balloons.style.setProperty('--hero-balloon-scale', scale.toFixed(3));
  };
  const scheduleUpdate = () => {
    if (frame === null) frame = requestAnimationFrame(updateScale);
  };

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  updateScale();
  return scheduleUpdate;
}

function initHoneyJarScroll() {
  const jar = document.querySelector('.honey-jar-slot');
  if (!jar) return () => {};

  let frame = null;
  const updateVisibility = () => {
    frame = null;
    if (!jar.getClientRects().length || !window.innerHeight) return;

    const rect = jar.getBoundingClientRect();
    const enterY = Number(jar.dataset.scrollEnter || 92);
    const exitY = Number(jar.dataset.scrollExit || 22);
    const topY = (rect.top / window.innerHeight) * 100;
    const bottomY = (rect.bottom / window.innerHeight) * 100;
    const insideScrollRange = topY <= enterY && bottomY >= exitY;

    jar.classList.toggle('is-visible', insideScrollRange);
    jar.classList.toggle('is-exiting-top', bottomY < exitY);
  };
  const scheduleUpdate = () => {
    if (frame === null) frame = requestAnimationFrame(updateVisibility);
  };

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  updateVisibility();
  return scheduleUpdate;
}

function initCountdownBeeScroll() {
  const section = document.getElementById('sec-countdown');
  const bee = section?.querySelector('.countdown-bee-slot');
  const trail = section?.querySelector('.countdown-bee-trail');
  if (!section || !bee || !trail) return () => {};

  let frame = null;
  let previousProgress = null;
  let lastTrailX = null;
  const addTrailDot = (x, y) => {
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('cx', String(x));
    dot.setAttribute('cy', String(y));
    dot.setAttribute('r', '2.4');
    dot.setAttribute('class', 'countdown-trail-dot');
    trail.appendChild(dot);
    dot.addEventListener('animationend', () => dot.remove(), { once: true });
  };

  const updateFlight = () => {
    frame = null;
    const sectionRect = section.getBoundingClientRect();
    if (!section.getClientRects().length || !sectionRect.height || !window.innerHeight) {
      bee.style.setProperty('--countdown-bee-travel', '-60vw');
      bee.style.setProperty('--countdown-bee-opacity', '0');
      bee.classList.remove('is-active');
      previousProgress = null;
      lastTrailX = null;
      return;
    }

    trail.setAttribute('viewBox', `0 0 ${sectionRect.width} ${sectionRect.height}`);
    trail.setAttribute('preserveAspectRatio', 'none');
    const sectionY = ((window.innerHeight / 2 - sectionRect.top) / sectionRect.height) * 100;
    const enterY = Number(bee.dataset.scrollEnter || 0);
    const exitY = Number(bee.dataset.scrollExit || 67.8);
    const pageExit = Number(bee.dataset.scrollPageExit || 26);
    const progress = Math.min(1, Math.max(0, (sectionY - enterY) / (exitY - enterY)));
    const pageMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pageScroll = (window.scrollY / pageMax) * 100;
    const hasReachedExit = sectionY >= exitY && pageScroll >= pageExit;
    const flightProgress = hasReachedExit ? 1 : Math.min(progress, 0.94);
    const fadeIn = Math.min(1, progress / 0.06);
    const fadeOut = Math.max(0, 1 - Math.max(0, flightProgress - 0.78) / 0.22);
    const opacity = hasReachedExit ? 0 : fadeIn * fadeOut;
    const travel = sectionRect.width + bee.offsetWidth + 104;
    const x = (flightProgress - 0.5) * travel;
    const centerX = sectionRect.width / 2 + x;
    const centerY = sectionRect.height * 0.17;

    if (previousProgress !== null && Math.abs(flightProgress - previousProgress) > 0.001) {
      const facing = flightProgress < previousProgress ? -1 : 1;
      bee.style.setProperty('--countdown-bee-facing', String(facing));
    }
    if (lastTrailX === null || Math.abs(centerX - lastTrailX) >= 7) {
      if (opacity > 0.05) addTrailDot(centerX, centerY);
      lastTrailX = centerX;
    }

    bee.style.setProperty('--countdown-bee-travel', `${x.toFixed(1)}px`);
    bee.style.setProperty('--countdown-bee-opacity', opacity.toFixed(3));
    bee.classList.toggle('is-active', opacity > 0.05);
    previousProgress = flightProgress;
  };
  const scheduleUpdate = () => {
    if (frame === null) frame = requestAnimationFrame(updateFlight);
  };

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  updateFlight();
  return scheduleUpdate;
}

document.addEventListener('DOMContentLoaded', () => {
  applyEventContent();
  hydratePngSlots();
  initCountdown();
  initWishForm();
  initDebugCoords();
  initScrollAnimations();
  const updateHeroBalloonScale = initHeroBalloonScroll();
  const updateHoneyJarVisibility = initHoneyJarScroll();
  const updateCountdownBee = initCountdownBeeScroll();
  initBeeFlight();

  initWelcomeFlow({
    onEnterInvitation: (guest) => {
      const guestName = guest?.nombre || 'Invitado Especial';
      setText('personalized-greeting', `¡Hola, ${guestName}! Qué alegría celebrar contigo`);
      animateHeroBabyName();
      updateHeroBalloonScale();
      updateHoneyJarVisibility();
      updateCountdownBee();
      const wishName = document.getElementById('wish-name');
      if (wishName) {
        wishName.value = guestName;
      }
      refreshScrollAnimations();
    },
  });
});
