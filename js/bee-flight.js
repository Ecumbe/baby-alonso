const TRAIL_LIFETIME_MS = 2400;
const TRAIL_DOT_SPACING = 9;

export function initBeeFlight() {
  const flightLayer = document.getElementById('bee-flight');
  const welcomeScreen = document.getElementById('welcome-screen');
  const bee = flightLayer?.querySelector('.bee-flight-image');
  const trail = flightLayer?.querySelector('.bee-flight-trail');
  if (!flightLayer || !welcomeScreen || !bee || !trail) return;

  let width = flightLayer.clientWidth;
  let height = flightLayer.clientHeight;
  let active = false;
  let animationFrame = null;
  let side = Math.random() < 0.5 ? -1 : 1;
  let legsInPass = 0;
  let facing = 1;
  let dots = [];
  let lastDotPoint = null;
  const randomBetween = (min, max) => min + Math.random() * (max - min);

  function resize() {
    const bounds = flightLayer.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    trail.setAttribute('viewBox', `0 0 ${width} ${height}`);
    trail.setAttribute('preserveAspectRatio', 'none');
  }

  function setBeePosition(x, y) {
    // Solo se refleja horizontalmente para mirar hacia el sentido del vuelo; no rota.
    bee.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scaleX(${facing})`;
  }

  function addDotsAlongPath(x, y, now) {
    if (!lastDotPoint) {
      lastDotPoint = { x, y };
      return;
    }

    const dx = x - lastDotPoint.x;
    const dy = y - lastDotPoint.y;
    const distance = Math.hypot(dx, dy);
    if (distance < TRAIL_DOT_SPACING) return;

    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('cx', String(x));
    dot.setAttribute('cy', String(y));
    dot.setAttribute('r', '2.1');
    dot.setAttribute('class', 'bee-trail-segment');
    trail.appendChild(dot);
    dots.push({ element: dot, createdAt: now });
    lastDotPoint = { x, y };
  }

  function updateTrail(now) {
    dots = dots.filter((dot) => {
      const age = now - dot.createdAt;
      if (age >= TRAIL_LIFETIME_MS) {
        dot.element.remove();
        return false;
      }
      const fadeIn = Math.min(1, age / 120);
      const fadeOut = Math.min(1, (TRAIL_LIFETIME_MS - age) / 750);
      dot.element.style.opacity = String(Math.min(fadeIn, fadeOut) * 0.8);
      return true;
    });
  }

  function nextTarget() {
    // Hace dos giros amplios y aleatorios antes de salir por el borde opuesto.
    if (legsInPass < 2) {
      return {
        x: randomBetween(width * 0.2, width * 0.8),
        y: randomBetween(height * 0.12, height * 0.88),
      };
    }
    return {
      x: side < 0 ? width + 52 : -52,
      y: randomBetween(height * 0.15, height * 0.85),
    };
  }

  function flyLeg(start) {
    if (!active) return;

    const target = nextTarget();
    const dx = target.x - start.x;
    const dy = target.y - start.y;
    const distance = Math.hypot(dx, dy);
    const bend = randomBetween(-0.26, 0.26) * distance;
    const control = {
      x: (start.x + target.x) / 2 - (dy / (distance || 1)) * bend,
      y: (start.y + target.y) / 2 + (dx / (distance || 1)) * bend,
    };
    const duration = randomBetween(3500, 5200);
    const began = performance.now();

    function frame(now) {
      if (!active) return;
      const t = Math.min(1, (now - began) / duration);
      const inverse = 1 - t;
      const baseX = inverse * inverse * start.x + 2 * inverse * t * control.x + t * t * target.x;
      const baseY = inverse * inverse * start.y + 2 * inverse * t * control.y + t * t * target.y;
      // Un pequeño aleteo lateral evita que el vuelo se sienta mecánico.
      const flutter = Math.sin(now * 0.009) * 2;
      const x = baseX + Math.cos(now * 0.007) * flutter;
      const y = baseY + Math.sin(now * 0.01) * 2.5;

      setBeePosition(x, y);
      addDotsAlongPath(x, y, now);
      updateTrail(now);

      if (t < 1) {
        animationFrame = requestAnimationFrame(frame);
        return;
      }

      const nextStart = { x: target.x, y: target.y };
      legsInPass += 1;
      if (legsInPass >= 3) {
        // La abeja sale de pantalla y reaparece desde el lado contrario.
        side *= -1;
        legsInPass = 0;
        facing = side > 0 ? -1 : 1;
        setBeePosition(nextStart.x, nextStart.y);
      }
      flyLeg(nextStart);
    }

    animationFrame = requestAnimationFrame(frame);
  }

  function stopFlight() {
    active = false;
    if (animationFrame !== null) cancelAnimationFrame(animationFrame);
    animationFrame = null;
    dots.forEach(({ element }) => element.remove());
    dots = [];
    lastDotPoint = null;
    flightLayer.classList.add('is-hidden');
  }

  function startFlight() {
    if (
      active ||
      welcomeScreen.classList.contains('is-hidden') ||
      welcomeScreen.classList.contains('is-leaving')
    ) return;
    active = true;
    flightLayer.classList.remove('is-hidden');
    resize();
    side = Math.random() < 0.5 ? -1 : 1;
    legsInPass = 0;
    const start = {
      x: side < 0 ? -52 : width + 52,
      y: randomBetween(height * 0.18, height * 0.82),
    };
    facing = side > 0 ? -1 : 1;
    setBeePosition(start.x, start.y);
    flyLeg(start);
  }

  resize();
  window.addEventListener('resize', resize);
  const screenObserver = new MutationObserver(() => {
    if (
      welcomeScreen.classList.contains('is-hidden') ||
      welcomeScreen.classList.contains('is-leaving')
    ) stopFlight();
    else startFlight();
  });
  screenObserver.observe(welcomeScreen, { attributes: true, attributeFilter: ['class'] });

  if (welcomeScreen.classList.contains('is-hidden')) stopFlight();
  else startFlight();
}
