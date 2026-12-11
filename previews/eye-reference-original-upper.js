(() => {
  'use strict';
  const figure = document.querySelector('.character-figure');
  if (!figure || figure.querySelector('.reference-eye-boundary')) return;
  const ns = 'http://www.w3.org/2000/svg';
  const defs = document.createElementNS(ns, 'svg');
  defs.setAttribute('width', '0');
  defs.setAttribute('height', '0');
  defs.style.position = 'absolute';
  defs.style.pointerEvents = 'none';
  defs.setAttribute('aria-hidden', 'true');
  defs.innerHTML = `<defs>
    <filter id="original-white-alpha" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1 1 1 0 -2.85"/><feComponentTransfer><feFuncA type="linear" slope="7"/></feComponentTransfer></filter>
    <mask id="original-eye-white" maskUnits="objectBoundingBox" maskContentUnits="objectBoundingBox" x="0" y="0" width="1" height="1" style="mask-type:alpha"><image href="assets/shancheng-eye-visible-reference.png" width="1" height="1" filter="url(#original-white-alpha)"/></mask>
    <!-- Retain the source RGB; only opacity is selected from the orange-red pixels. -->
    <filter id="original-lash-alpha" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  3 -3 0 0 -.25"/></filter>
    <clipPath id="original-upper-clip"><path d="M97 143H131V157H97z M154 143H194V157H154z"/></clipPath><clipPath id="original-lash-clip"><path d="M106 164.5H126V171.8H106z M160 165.5H186V172H160z"/></clipPath>
  </defs>`;
  figure.prepend(defs);
  for (const side of ['left', 'right']) {
    const iris = figure.querySelector(`.iris-window-${side}`);
    if (!iris) continue;
    const boundary = document.createElement('span');
    boundary.className = `reference-eye-boundary reference-eye-boundary-${side}`;
    boundary.setAttribute('aria-hidden', 'true');
    iris.before(boundary);
    boundary.append(iris);
  }
  const lashes = document.createElementNS(ns, 'svg');
  lashes.setAttribute('viewBox', '0 0 300 300');
  lashes.setAttribute('aria-hidden', 'true');
  lashes.classList.add('reference-eyelashes');
  lashes.innerHTML = `<image href="assets/shancheng-lash-natural-reference.png" width="300" height="300" clip-path="url(#original-upper-clip)" filter="url(#original-lash-alpha)"/><image href="assets/shancheng-lash-natural-reference.png" width="300" height="300" clip-path="url(#original-lash-clip)" filter="url(#original-lash-alpha)"/>`;
  figure.append(lashes);
})();
