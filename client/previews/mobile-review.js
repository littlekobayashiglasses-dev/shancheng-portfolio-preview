(() => {
  'use strict';
  const header = document.querySelector('.site-header');
  const nav = header?.querySelector('nav[aria-label="主要導覽"]');
  const compare = header?.querySelector('.preview-link');
  if (!header || !nav) return;
  const narrow = window.matchMedia('(max-width:420px)');
  const mobile = window.matchMedia('(max-width:650px)');

  // A real text label avoids the duplicated CSS-generated screen-reader name.
  function syncLabel(){
    if (compare) compare.textContent = narrow.matches ? '← 比較版本' : '← 比較其他版本';
  }
  syncLabel();
  narrow.addEventListener?.('change', syncLabel);

  let lastY = window.scrollY;
  let distance = 0;
  let direction = 0;
  let frame = 0;
  function update(){
    frame = 0;
    const y = window.scrollY;
    if (!mobile.matches || y < 100 || header.contains(document.activeElement)) {
      header.classList.remove('is-compact');
      distance = direction = 0;
      lastY = y;
      return;
    }
    const delta = y - lastY;
    lastY = y;
    if (Math.abs(delta) < 1) return;
    const nextDirection = Math.sign(delta);
    distance = nextDirection === direction ? distance + Math.abs(delta) : Math.abs(delta);
    direction = nextDirection;
    if (distance < 12) return;
    header.style.setProperty('--compact-offset', `${Math.round(nav.offsetTop)}px`);
    header.classList.toggle('is-compact', direction > 0);
    distance = 0;
  }
  function schedule(){ if (!frame) frame = requestAnimationFrame(update); }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule, {passive:true});
  mobile.addEventListener?.('change', schedule);
  header.addEventListener('focusin', () => header.classList.remove('is-compact'));
  schedule();
})();
