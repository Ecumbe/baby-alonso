// ============================================================================
// ANIMACIONES AL DESLIZAR (APARECER AL ENTRAR Y DESAPARECER AL SALIR)
// ============================================================================
let observer = null;

export function initScrollAnimations() {
  const animatedEls = Array.from(document.querySelectorAll('[data-scroll-anim]'));
  if (!animatedEls.length) return;

  if (observer) observer.disconnect();

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const el = entry.target;
        if (entry.isIntersecting) {
          el.classList.add('is-visible');
          el.classList.remove('is-exiting-top', 'is-exiting-bottom');
        } else {
          el.classList.remove('is-visible');
          // Determina si salió por arriba o por abajo para animar la desaparición
          if (entry.boundingClientRect.top < 0) {
            el.classList.add('is-exiting-top');
            el.classList.remove('is-exiting-bottom');
          } else {
            el.classList.add('is-exiting-bottom');
            el.classList.remove('is-exiting-top');
          }
        }
      });
    },
    {
      threshold: 0.18,
      rootMargin: '-4% 0px -8% 0px',
    }
  );

  animatedEls.forEach((el) => observer.observe(el));
}

export function refreshScrollAnimations() {
  initScrollAnimations();
}
