(() => {
  'use strict';
  const figure = document.querySelector('.character-figure');
  if (!figure || figure.querySelector('.original-lashes')) return;
  // Show only the red-orange pixels from the user's original reference.  Its
  // black skin and neutral-coloured glasses must not cover the moving irises.
  const layer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  layer.setAttribute('viewBox', '0 0 300 300');
  layer.setAttribute('aria-hidden', 'true');
  layer.setAttribute('focusable', 'false');
  layer.classList.add('original-lashes');
  layer.innerHTML = `<defs>
    <filter id="original-lashes-color-key" color-interpolation-filters="sRGB">
      <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  5 -8 0 0 0"/>
      <!-- Suppress dim red-brown pixels created by the reference's black
           face backing; keep the strongest original orange lash pixels. -->
      <feComponentTransfer><feFuncA type="linear" slope="3" intercept="-1.95"/></feComponentTransfer>
    </filter>
    <clipPath id="original-lashes-clip"><path d="M106 164.5H126V171.8H106z M160 165.5H186V172H160z"/></clipPath>
  </defs><image href="assets/shancheng-lashes-reference.png" width="300" height="300" clip-path="url(#original-lashes-clip)" filter="url(#original-lashes-color-key)"/>`;
  figure.append(layer);
})();
