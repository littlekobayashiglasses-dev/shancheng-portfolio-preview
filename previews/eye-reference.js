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
    <filter id="reference-iris-clean" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feColorMatrix in="SourceGraphic" result="orange" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.5 -2.5 0 0 -.25"/>
      <feColorMatrix in="SourceGraphic" result="highlight" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  8.333 8.333 8.333 0 -24"/>
      <feComposite in="orange" in2="highlight" operator="arithmetic" k2="1" k3="1" result="eye-alpha"/>
      <feComposite in="SourceGraphic" in2="eye-alpha" operator="in"/>
    </filter>
    <filter id="reference-white-alpha" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1 1 1 0 -2.85"/><feComponentTransfer><feFuncA type="linear" slope="7"/></feComponentTransfer></filter>
    <mask id="reference-eye-white" maskUnits="objectBoundingBox" maskContentUnits="objectBoundingBox" x="0" y="0" width="1" height="1" style="mask-type:alpha"><image href="assets/shancheng-eye-visible-reference.png" width="1" height="1" filter="url(#reference-white-alpha)"/></mask>
    <!-- The reference exports orange over solid black. Recover the original
         orange and the antialias coverage from the red channel rather than
         treating those dark blended edge pixels as opaque black. -->
    <filter id="reference-black-alpha" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 .878  0 0 0 0 .427  0 0 0 0 .275  1.138 0 0 0 0"/></filter>
    <clipPath id="reference-lash-clip"><path d="M106 164.5H126V171.8H106z M160 165.5H186V172H160z"/></clipPath>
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
  lashes.innerHTML = `<image href="assets/shancheng-frame-reference.png" width="300" height="300" clip-path="url(#reference-lash-clip)" filter="url(#reference-black-alpha)"/>`;
  figure.append(lashes);
})();
