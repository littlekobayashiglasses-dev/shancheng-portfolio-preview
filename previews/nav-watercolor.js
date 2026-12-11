(() => {
  'use strict';
  // The document has a <base href="../">, so the original section links
  // otherwise drop a preview query string and reload a different cached page.
  // Keep links to this document on the exact current path and query, including
  // when the standalone site is opened from file://.
  const currentDocument = new URL(window.location.href);
  const sectionHashes = new Set(['#top', '#collection', '#viewer', '#about']);
  for (const link of document.querySelectorAll('a[href*="#"]')) {
    let destination;
    try { destination = new URL(link.getAttribute('href'), document.baseURI); }
    catch (_) { continue; }
    if (!sectionHashes.has(destination.hash) ||
        destination.origin !== currentDocument.origin ||
        destination.host !== currentDocument.host ||
        destination.pathname !== currentDocument.pathname) continue;
    const sameDocument = new URL(currentDocument.href);
    sameDocument.hash = destination.hash;
    link.href = sameDocument.href;
  }

  const header = document.querySelector('.site-header');
  const nav = header && header.querySelector('nav[aria-label="主要導覽"]');
  if (!header || !nav) return;

  const sections = ['collection', 'viewer', 'about'].map(id => ({
    element: document.getElementById(id),
    link: nav.querySelector(`a[href$="#${id}"]`)
  })).filter(item => item.element && item.link);
  if (!sections.length) return;

  let frame = 0;
  let selected = null;
  function update() {
    frame = 0;
    // The sticky header may wrap to two or three rows on narrower screens.
    const headerBottom = Math.max(0, header.getBoundingClientRect().bottom);
    const activationLine = Math.min(window.innerHeight - 1, Math.max(headerBottom + 20, window.innerHeight * .22));
    let active = null;
    for (const item of sections) {
      if (item.element.getBoundingClientRect().top <= activationLine) active = item;
    }
    // The final section can be shorter than the viewport on tall screens.
    if (active && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) active = sections[sections.length - 1];
    if (active === selected) return;
    selected = active;
    for (const item of sections) {
      if (item === active) item.link.setAttribute('aria-current', 'location');
      else item.link.removeAttribute('aria-current');
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule, {passive:true});
  window.addEventListener('pageshow', schedule);
  window.addEventListener('load', schedule, {once:true});
  document.addEventListener('toggle', schedule, true);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(schedule);
    observer.observe(header);
    sections.forEach(item => observer.observe(item.element));
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule).catch(() => {});
  schedule();
})();
