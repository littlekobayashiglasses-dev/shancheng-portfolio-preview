(() => {
  'use strict';

  // A separate fixed frame avoids altering either original iris or the gaze code.
  for (const side of ['left', 'right']) {
    const iris = document.querySelector(`.character-figure > .iris-window-${side}`);
    if (!iris) continue;
    const boundary = document.createElement('span');
    boundary.className = `iris-boundary iris-boundary-${side}`;
    boundary.setAttribute('aria-hidden', 'true');
    iris.before(boundary);
    boundary.append(iris);
  }
})();
