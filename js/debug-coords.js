import { CONFIG } from './config.js?v=20261218-9';

// ============================================================================
// MODO COORDENADAS: Permite tocar/pasar el cursor para conocer X% e Y% exactos
// y reportar dónde colocar imágenes PNG y fondos.
// ============================================================================
export function initDebugCoords() {
  const params = new URLSearchParams(window.location.search);
  const urlOverride = params.get('coords');

  const isEnabled =
    urlOverride === '1'
      ? true
      : urlOverride === '0'
        ? false
        : Boolean(CONFIG.DEBUG_COORDS);

  if (!isEnabled) return;

  const hud = document.getElementById('coord-hud');
  const hudBody = document.getElementById('coord-hud-body');
  const readout = document.getElementById('coord-readout');
  const scrollReadout = document.getElementById('coord-scroll-readout');
  const scrollTargetsReadout = document.getElementById('coord-scroll-targets');
  const snippet = document.getElementById('coord-snippet');
  const btnGrid = document.getElementById('coord-toggle-grid');
  const btnSlots = document.getElementById('coord-toggle-slots');
  const btnMin = document.getElementById('coord-minimize');
  const btnCopy = document.getElementById('coord-copy-btn');

  document.body.classList.add('debug-coords-active', 'debug-grid-on', 'debug-slots-on');
  hud?.classList.remove('is-hidden');

  let activePin = null;
  let lastSnippet = 'sección: - | x: 0% | y: 0%';

  btnGrid?.addEventListener('click', () => {
    document.body.classList.toggle('debug-grid-on');
  });

  btnSlots?.addEventListener('click', () => {
    document.body.classList.toggle('debug-slots-on');
  });

  btnMin?.addEventListener('click', () => {
    hudBody?.classList.toggle('is-hidden');
  });

  btnCopy?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(lastSnippet);
      const original = btnCopy.textContent;
      btnCopy.textContent = '¡Copiado!';
      setTimeout(() => {
        btnCopy.textContent = original;
      }, 1200);
    } catch {
      window.prompt('Copia estas coordenadas:', lastSnippet);
    }
  });

  function updateReadout(sectionEl, clientX, clientY, placePin = false) {
    const rect = sectionEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const xPct = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100));
    const secName = sectionEl.getAttribute('data-coord-section') || 'desconocida';

    const xStr = xPct.toFixed(1);
    const yStr = yPct.toFixed(1);

    lastSnippet = `sección: ${secName} | x: ${xStr}% | y: ${yStr}%`;
    if (readout) {
      readout.textContent = `Sección "${secName}" — X: ${xStr}% | Y: ${yStr}% (${Math.round(clientX - rect.left)}px, ${Math.round(clientY - rect.top)}px)`;
    }
    if (snippet) {
      snippet.textContent = lastSnippet;
    }

    if (placePin) {
      activePin?.remove();
      const pin = document.createElement('span');
      pin.className = 'coord-pin';
      pin.style.left = `${xStr}%`;
      pin.style.top = `${yStr}%`;
      sectionEl.appendChild(pin);
      activePin = pin;
    }
  }

  function updateScrollReadout() {
    const viewportY = window.innerHeight / 2;
    const sections = Array.from(document.querySelectorAll('[data-coord-section]'));
    const sectionEl = sections.find((section) => {
      const rect = section.getBoundingClientRect();
      return rect.height > 0 && rect.top <= viewportY && rect.bottom >= viewportY;
    });
    const sectionName = sectionEl?.getAttribute('data-coord-section') || '-';
    const rect = sectionEl?.getBoundingClientRect();
    const xPct = rect?.width
      ? Math.min(100, Math.max(0, ((window.innerWidth / 2 - rect.left) / rect.width) * 100))
      : 50;
    const yPct = rect?.height
      ? Math.min(100, Math.max(0, ((viewportY - rect.top) / rect.height) * 100))
      : 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollPct = Math.round((window.scrollY / maxScroll) * 100);
    const xStr = xPct.toFixed(1);
    const yStr = yPct.toFixed(1);

    if (scrollReadout) {
      scrollReadout.textContent = `Desplazamiento: ${scrollPct}% · sección: ${sectionName} · x: ${xStr}% · y: ${yStr}%`;
    }
    if (scrollTargetsReadout) {
      const targets = Array.from(document.querySelectorAll('[data-scroll-enter][data-scroll-exit]'));
      scrollTargetsReadout.textContent = targets.length
        ? targets.map((target) => {
          const pageExit = target.dataset.scrollPageExit
            ? ` · scroll ${target.dataset.scrollPageExit}%`
            : '';
          return `${target.dataset.scrollLabel || target.dataset.pngSlot}: X ${target.dataset.scrollX || 50}% · entra Y ${target.dataset.scrollEnter}% · sale Y ${target.dataset.scrollExit}%${pageExit}`;
        }).join(' | ')
        : 'Objetos animados: añade coordenadas de entrada y salida en sus atributos.';
    }
    lastSnippet = `sección: ${sectionName} | desplazamiento: ${scrollPct}% | x: ${xStr}% | y: ${yStr}%`;
    if (snippet) snippet.textContent = lastSnippet;
  }

  let scrollFrame = null;
  window.addEventListener('scroll', () => {
    if (scrollFrame !== null) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = null;
      updateScrollReadout();
    });
  }, { passive: true });
  window.addEventListener('resize', updateScrollReadout);
  const invitationMain = document.getElementById('invitation-main');
  if (invitationMain) {
    const visibilityObserver = new MutationObserver(updateScrollReadout);
    visibilityObserver.observe(invitationMain, { attributes: true, attributeFilter: ['class'] });
  }
  updateScrollReadout();

  document.addEventListener('pointerdown', (e) => {
    if (hud && hud.contains(e.target)) return;
    const section = e.target.closest('[data-coord-section]');
    if (!section) return;
    updateReadout(section, e.clientX, e.clientY, true);
  });

  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (hud && hud.contains(e.target)) return;
    const section = e.target.closest('[data-coord-section]');
    if (!section) return;
    updateReadout(section, e.clientX, e.clientY, false);
  });
}
