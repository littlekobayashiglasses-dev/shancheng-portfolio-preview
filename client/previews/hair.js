(() => {
  'use strict';
  const figure = document.querySelector('.character-figure');
  if (!figure || figure.querySelector('.hair-hotspot')) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  // The source files are composites: reveal the hair behind the tuft through a
  // small cutout, then animate a clipped copy of the original tuft above it.
  const underlay = document.createElement('img');
  underlay.className = 'character-ahoge-underlay';
  underlay.src = 'assets/shancheng-ponytail.png';
  underlay.alt = '';
  underlay.setAttribute('aria-hidden', 'true');
  underlay.draggable = false;
  const ahoge = document.createElement('img');
  ahoge.className = 'character-ahoge-moving';
  ahoge.src = 'assets/shancheng-ahoge.png';
  ahoge.alt = '';
  ahoge.setAttribute('aria-hidden', 'true');
  ahoge.draggable = false;
  figure.prepend(underlay);
  figure.append(ahoge);
  let ahogeAnimation = null;
  const parts = [
    {name:'ahoge', label:'輕觸山橙的呆毛'},
    {name:'ponytail', label:'輕觸山橙的馬尾'}
  ];
  for (const part of parts) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `hair-hotspot hair-hotspot-${part.name}`;
    button.setAttribute('aria-label', part.label);
    const effect = document.createElement('span');
    effect.className = `hair-effect hair-effect-${part.name}`;
    effect.setAttribute('aria-hidden', 'true');
    const star = document.createElement('span');
    star.className = 'hair-effect-piece hair-effect-star';
    const orb = document.createElement('span');
    orb.className = 'hair-effect-piece hair-effect-orb';
    const ripple = document.createElement('span');
    ripple.className = 'hair-effect-piece hair-effect-ripple';
    effect.append(ripple, star, orb);
    figure.append(button, effect);
    let animations = [];
    button.addEventListener('click', event => {
      event.stopPropagation();
      animations.forEach(animation => animation.cancel());
      animations = [];
      if (part.name === 'ahoge' && ahoge.animate && !reduced.matches) {
        if (ahogeAnimation) ahogeAnimation.cancel();
        ahogeAnimation = ahoge.animate([
          {transform:'rotate(0deg)'},
          {transform:'rotate(7deg)',offset:.18},
          {transform:'rotate(-5deg)',offset:.42},
          {transform:'rotate(2.5deg)',offset:.65},
          {transform:'rotate(-1deg)',offset:.84},
          {transform:'rotate(0deg)'}
        ], {duration:1100,easing:'ease-in-out'});
      }
      if (!star.animate) return;
      const still = reduced.matches;
      const timing = {duration:still ? 400 : 1000, easing:'cubic-bezier(.16,1,.3,1)'};
      const starFrames = still
        ? [{opacity:.9},{opacity:0}]
        : [{opacity:0,transform:'translateY(3px) scale(.35) rotate(-18deg)'},{opacity:1,transform:'translateY(-3px) scale(1) rotate(0deg)',offset:.35},{opacity:0,transform:'translateY(-9px) scale(.8) rotate(12deg)'}];
      const orbFrames = still
        ? [{opacity:.8},{opacity:0}]
        : [{opacity:0,transform:'translateY(2px) scale(.45)'},{opacity:.9,transform:'translateY(-2px) scale(1)',offset:.38},{opacity:0,transform:'translateY(-8px) scale(.6)'}];
      const rippleFrames = still
        ? [{opacity:.7},{opacity:0}]
        : [{opacity:0,transform:'scale(.45)'},{opacity:.8,transform:'scale(.78)',offset:.25},{opacity:0,transform:'scale(1.35)'}];
      animations = [ripple.animate(rippleFrames,timing),star.animate(starFrames,timing),orb.animate(orbFrames,{...timing,delay:still ? 0 : 60})];
    });
  }
})();
