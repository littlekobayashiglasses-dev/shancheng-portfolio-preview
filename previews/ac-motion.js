(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches || !Element.prototype.animate) return;
  const easing = 'cubic-bezier(.16,1,.3,1)';
  const animateIn = (element, delay = 0) => element.animate(
    [{ opacity: 0.7, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }],
    { duration: 550, delay, easing }
  );
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        animateIn(entry.target);
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12 });
    document.querySelectorAll('.collection .section-head, .viewer-copy, .about').forEach(el => observer.observe(el));
  }
  const grid = document.getElementById('work-grid');
  if (grid) {
    let pending = false;
    const observer = new MutationObserver(() => {
      if (pending || reduce.matches) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        grid.querySelectorAll('.work-card').forEach((card, index) => animateIn(card, Math.min(index * 45, 180)));
      });
    });
    observer.observe(grid, { childList: true });
  }
  const image = document.getElementById('viewer-image');
  if (image) new MutationObserver(() => {
    if (!reduce.matches) image.animate([{opacity:.65},{opacity:1}], {duration:300,easing});
  }).observe(image, { attributes:true, attributeFilter:['src'] });
})();
