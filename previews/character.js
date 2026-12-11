(() => {
  'use strict';
  const character = document.querySelector('.hero-character');
  if (!character) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  let inView = false;
  let frame = 0;
  let latestPointer = null;
  let glowAnimation = null;
  const halo = character.querySelector('.character-halo');
  const glow = character.querySelector('.character-glow');
  if (halo && glow) halo.addEventListener('click', () => {
    if (glowAnimation) glowAnimation.cancel();
    const frames = reduced.matches
      ? [{opacity: 0.65}, {opacity: 0}]
      : [{opacity: 0.8, transform: 'scale(.82)'}, {opacity: 0.45, transform: 'scale(1.06)', offset: .55}, {opacity: 0, transform: 'scale(1.25)'}];
    if (typeof glow.animate === 'function') glowAnimation = glow.animate(frames, {duration: reduced.matches ? 250 : 800, easing:'cubic-bezier(.16,1,.3,1)'});
  });

  function resetGaze() {
    character.style.setProperty('--gaze-x', '0px');
    character.style.setProperty('--gaze-y', '0px');
  }
  function syncMotion() {
    const active = inView && !document.hidden && !reduced.matches;
    character.classList.toggle('is-in-view', active);
    if (!active || !finePointer.matches) resetGaze();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      syncMotion();
    }, { threshold: 0.05 }).observe(character);
  } else { inView = true; syncMotion(); }
  document.addEventListener('visibilitychange', syncMotion);
  reduced.addEventListener?.('change', syncMotion);
  finePointer.addEventListener?.('change', syncMotion);
  window.addEventListener('pointermove', event => {
    if (!inView || document.hidden || reduced.matches || !finePointer.matches || event.pointerType !== 'mouse') return;
    latestPointer = { x: event.clientX, y: event.clientY };
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!latestPointer || !inView || reduced.matches) return;
      const rect = character.getBoundingClientRect();
      const dx = latestPointer.x - (rect.left + rect.width * .48);
      const dy = latestPointer.y - (rect.top + rect.height * .53);
      const distance = Math.hypot(dx,dy) || 1;
      const horizontalReach = Math.min(rect.width * .014, 5);
      const verticalReach = dy < 0 ? Math.min(rect.width * .022, 7.5) : Math.min(rect.width * .008, 3);
      const intensity = Math.min(1, distance / 180);
      character.style.setProperty('--gaze-x', `${(dx / distance * horizontalReach * intensity).toFixed(2)}px`);
      character.style.setProperty('--gaze-y', `${(dy / distance * verticalReach * intensity).toFixed(2)}px`);
    });
  }, { passive:true });
  document.addEventListener('pointerleave', resetGaze);
})();
