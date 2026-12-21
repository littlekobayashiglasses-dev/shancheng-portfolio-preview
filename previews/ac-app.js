(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const categories = { acrylic: '壓克力立牌', apparel: '印花衣物', mirror: '鏡子' };
  const sampleWorks = [
    { id: 'provided-acrylic', name: '圖案立牌示範', category: 'acrylic', date: '', image: 'assets/user-standee.png', description: '使用你提供的圖片製作立牌效果示範。', sample: true, provided: true },
    { id: 'sample-acrylic', name: '午後的小小時光', category: 'acrylic', date: '2025-04-18', image: 'assets/preview-acrylic.svg', description: '把一點想像，放進日常的角落。', sample: true },
    { id: 'sample-shirt', name: 'ORBIT 印花上衣', category: 'apparel', date: '2025-03-02', image: 'assets/preview-shirt.svg', description: '將喜歡的圖案穿在身上。', sample: true },
    { id: 'sample-mirror', name: '橘色日常隨身鏡', category: 'mirror', date: '2025-01-21', image: 'assets/preview-mirror.svg', description: '每天都能帶走的一點好心情。', sample: true }
  ];
  const storageKey = 'personal-work-portfolio-v1';
  let savedWorks = [];
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(parsed)) savedWorks = parsed.filter(w => w && w.id && w.name && w.image);
  } catch (_) { /* Work still functions for the current session. */ }
  let works = [...savedWorks, ...sampleWorks];
  let current = sampleWorks[0];
  let activeFilter = 'all';
  let angle = 0;
  let tilt = 0;
  let dragStart = null;
  const demoThicknessKey = 'personal-work-demo-thickness-v1';
  let demoThickness = {};
  try { demoThickness = JSON.parse(localStorage.getItem(demoThicknessKey) || '{}') || {}; } catch (_) {}
  const demoDimensionsKey = 'personal-work-demo-dimensions-v1';
  let demoDimensions = {};
  try { demoDimensions = JSON.parse(localStorage.getItem(demoDimensionsKey) || '{}') || {}; } catch (_) {}
  const stage = $('#viewer-stage');
  const dialog = $('#work-dialog');
  const form = $('#work-form');
  const error = $('#form-error');
  // Dimensions are optional details: leave them closed until a visitor needs them.
  function makeSpecificationDetails(label) {
    const details = document.createElement('details');
    details.className = 'specification-details';
    const summary = document.createElement('summary');
    summary.textContent = label;
    details.append(summary);
    return details;
  }
  const viewerSpecs = makeSpecificationDetails('尺寸與規格');
  viewerSpecs.classList.add('viewer-specifications');
  const viewerThicknessControl = $('#thickness-control');
  const viewerDimensionControl = $('#dimensions-control');
  viewerThicknessControl.before(viewerSpecs);
  const viewerMeasurement = document.createElement('p');
  viewerMeasurement.className = 'viewer-measurement';
  viewerMeasurement.setAttribute('aria-live', 'polite');
  viewerSpecs.before(viewerMeasurement);
  // Keep the decorative label outside the preview so it never covers artwork.
  const viewerWatermark = $('.viewer-stage .stage-watermark');
  if (viewerWatermark) {
    viewerWatermark.textContent = 'LOOK AGAIN.';
    $('.viewer-controls').after(viewerWatermark);
  }
  $('#viewer-width').placeholder = '例：6';
  $('#viewer-height').placeholder = '例：10';
  viewerSpecs.append(viewerThicknessControl, viewerDimensionControl);
  const viewerApparelControl = document.createElement('div');
  viewerApparelControl.className = 'apparel-specification';
  viewerApparelControl.innerHTML = '<label for="viewer-apparel-size">服飾尺碼</label><input id="viewer-apparel-size" type="text" maxlength="80" placeholder="例如：S、M、L 或均碼"><label for="viewer-apparel-notes">版型與備註</label><textarea id="viewer-apparel-notes" rows="2" maxlength="200" placeholder="例如：寬鬆版型、偏大一號"></textarea><span class="apparel-size-error" role="status" aria-live="polite"></span>';
  viewerSpecs.append(viewerApparelControl);
  const formSpecs = makeSpecificationDetails('尺寸與規格（選填）');
  formSpecs.classList.add('form-specifications');
  const formThicknessControl = $('#form-thickness-field');
  const formDimensionControl = form.querySelector('.form-dimensions');
  formThicknessControl.before(formSpecs);
  formSpecs.append(formThicknessControl, formDimensionControl);
  const formApparelControl = document.createElement('div');
  formApparelControl.className = 'form-apparel-specification';
  formApparelControl.innerHTML = '<label for="form-apparel-size">服飾尺碼 <span class="optional">選填</span><input id="form-apparel-size" name="apparelSize" type="text" maxlength="80" placeholder="例如：S、M、L 或均碼"></label><label for="form-apparel-notes">版型與備註 <span class="optional">選填</span><textarea id="form-apparel-notes" name="apparelNotes" rows="2" maxlength="200" placeholder="例如：寬鬆版型、偏大一號"></textarea></label>';
  formSpecs.append(formApparelControl);
  form.addEventListener('invalid', event => {
    if (formSpecs.contains(event.target)) formSpecs.open = true;
  }, true);
  // Embedded masks let the standalone file:// version render without cross-origin mask fetches.
  const standaloneMasks = {
    'assets/user-standee.png': 'data:image/png;base64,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',
    'assets/preview-acrylic.svg': 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA1MjAgNjAwIj4KPGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJnbGFzcyIgeDE9IjAiIHgyPSIxIiB5MT0iMCIgeTI9IjEiPjxzdG9wIHN0b3AtY29sb3I9IiNiM2JlYWYiIHN0b3Atb3BhY2l0eT0iLjg2Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2RkZGZkYiIgc3RvcC1vcGFjaXR5PSIuNTUiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNmZmZmZmYiIHN0b3Atb3BhY2l0eT0iLjg4Ii8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImJvZHkiIHgxPSIwIiB4Mj0iMCIgeTE9IjAiIHkyPSIxIj48c3RvcCBzdG9wLWNvbG9yPSIjZTRhMjczIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjYzU4YjY4Ii8+PC9saW5lYXJHcmFkaWVudD48ZmlsdGVyIGlkPSJzIj48ZmVHYXVzc2lhbkJsdXIgc3RkRGV2aWF0aW9uPSI5Ii8+PC9maWx0ZXI+PC9kZWZzPgo8ZWxsaXBzZSBjeD0iMjYwIiBjeT0iNTQzIiByeD0iMTU3IiByeT0iMjAiIGZpbGw9IiMwYTFhMTEiIG9wYWNpdHk9Ii4yMyIgZmlsdGVyPSJ1cmwoI3MpIi8+CjxwYXRoIGQ9Ik0xMDIgNTMxIFEyNjAgNDk0IDQxOCA1MzEgTDM5MiA1NDggUTI1OCA1NjYgMTI3IDU0OFoiIGZpbGw9IiNkMGRhY2YiIGZpbGwtb3BhY2l0eT0iLjY1IiBzdHJva2U9IiNlOWVmZWIiIHN0cm9rZS13aWR0aD0iNSIvPjxlbGxpcHNlIGN4PSIyNjAiIGN5PSI1MzIiIHJ4PSIxMzIiIHJ5PSIxMiIgZmlsbD0iIzk2YjliOSIgZmlsbC1vcGFjaXR5PSIuNiIvPgo8cGF0aCBkPSJNMTM3IDQ1NCBMMTM3IDE2OSBRMTM3IDc2IDIwNCA1OCBRMjU3IDkgMzExIDU4IFEzODIgNzUgMzgyIDE2OSBMMzgyIDQ1MSBRMzgyIDQ3NyAzNTYgNDg2IEwxNjQgNDg2IFExMzcgNDc4IDEzNyA0NTRaIiBmaWxsPSJ1cmwoI2dsYXNzKSIgc3Ryb2tlPSIjZTllZmViIiBzdHJva2Utd2lkdGg9IjgiLz4KPHBhdGggZD0iTTE1MSA0MjcgTDE1MSAxNjkgUTE1MSA4NiAyMTEgNzIgUTI2MCAyNCAzMDYgNzIgUTM2NiA4OCAzNjcgMTY5IEwzNjcgNDI3WiIgZmlsbD0iIzQyNmU2YyIvPgo8Y2lyY2xlIGN4PSIyNTgiIGN5PSIyMDQiIHI9IjEwMCIgZmlsbD0iI2MzYTc3ZiIvPjxwYXRoIGQ9Ik0xNjAgMjk1IFEyMDggMjI0IDI1OSAyNzggUTMxNCAyMjIgMzYwIDI5MiBMMzYwIDQzMyBMMTYwIDQzM1oiIGZpbGw9IiNlNGEyNzMiLz48cGF0aCBkPSJNMTYwIDM0OCBRMjAyIDI4NCAyNTQgMzQxIFEzMTAgMjkxIDM2MCAzNDAgTDM2MCA0MzMgTDE2MCA0MzNaIiBmaWxsPSIjYjNiZWFmIi8+CjxwYXRoIGQ9Ik0yMTEgMTk5IFEyMTIgMTU4IDI1OSAxNTcgUTMwNyAxNTggMzA5IDE5OSBMMzA5IDMwNCBRMzAwIDM0MyAyNTkgMzQ0IFEyMTkgMzQzIDIxMSAzMDRaIiBmaWxsPSJ1cmwoI2JvZHkpIiBzdHJva2U9IiM0MjZlNmMiIHN0cm9rZS13aWR0aD0iNyIvPgo8cGF0aCBkPSJNMjEzIDE5NCBRMjE3IDE0NiAyNjAgMTQ2IFEzMDcgMTQ2IDMwNyAxOTQgUTI4NSAxODQgMjc0IDE3MyBRMjQ0IDE5OSAyMTMgMTk0WiIgZmlsbD0iIzQyNmU2YyIvPgo8Y2lyY2xlIGN4PSIyNDQiIGN5PSIyMjEiIHI9IjUiIGZpbGw9IiM0MjZlNmMiLz48Y2lyY2xlIGN4PSIyNzciIGN5PSIyMjEiIHI9IjUiIGZpbGw9IiM0MjZlNmMiLz48cGF0aCBkPSJNMjQ5IDIzOCBRMjYwIDI0OCAyNzIgMjM4IiBmaWxsPSJub25lIiBzdHJva2U9IiM0MjZlNmMiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLXdpZHRoPSI1Ii8+CjxwYXRoIGQ9Ik0yMTMgMjc1IFExODYgMjc5IDE3OSAzMDcgTTMwNiAyNzUgUTMzNCAyNzkgMzQwIDMwNyIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjNDI2ZTZjIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS13aWR0aD0iMTAiLz48cGF0aCBkPSJNMjMzIDMzOSBMMjI3IDM5MSBNMjg1IDMzOSBMMjkxIDM5MSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjNDI2ZTZjIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS13aWR0aD0iMTMiLz4KPHBhdGggZD0iTTE1OSA5OSBMMTU5IDI0MSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utb3BhY2l0eT0iLjciIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLXdpZHRoPSI1Ii8+PHBhdGggZD0iTTM1MCAxMDcgTDM1MCAxNzgiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLW9wYWNpdHk9Ii41NSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2Utd2lkdGg9IjQiLz4KPGNpcmNsZSBjeD0iMzIyIiBjeT0iMTEzIiByPSI4IiBmaWxsPSIjZGRkZmRiIi8+PHBhdGggZD0iTTE5MCAxMjAgbDUgMTIgMTIgNSAtMTIgNSAtNSAxMiAtNS0xMiAtMTItNSAxMi01WiIgZmlsbD0iI2RkZGZkYiIvPgo8L3N2Zz4NCg0K'
  };
  const viewerImage = $('#viewer-image');
  const viewerObject = $('#viewer-object');
  // Product-demo options: they change the presentation layer only, never the uploaded artwork.
  viewerObject.dataset.material = 'clear';
  viewerObject.dataset.hardware = 'none';
  stage.dataset.backdrop = 'cream';
  function bindOptionGroup(selector, apply) {
    document.querySelectorAll(selector).forEach(button => {
      button.addEventListener('click', () => {
        document.querySelectorAll(selector).forEach(item => {
          const active = item === button;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-pressed', String(active));
        });
        apply(button.dataset[selector.includes('material') ? 'material' : selector.includes('hardware') ? 'hardware' : 'backdrop']);
      });
      button.setAttribute('aria-pressed', String(button.classList.contains('is-active')));
    });
  }
  bindOptionGroup('[data-material]', value => { viewerObject.dataset.material = value; });
  bindOptionGroup('[data-hardware]', value => { viewerObject.dataset.hardware = value; });
  bindOptionGroup('[data-backdrop]', value => { stage.dataset.backdrop = value; });
  function updateSourceRatio() {
    if (viewerImage.naturalWidth && viewerImage.naturalHeight) {
      viewerObject.style.setProperty('--source-ratio', String(viewerImage.naturalWidth / viewerImage.naturalHeight));
    }
  }
  viewerImage.addEventListener('load', updateSourceRatio);

  function formatDate(value) {
    if (!value) return '製作日期未提供';
    const parts = value.split('-');
    return parts.length === 3 ? `${parts[0]}.${parts[1]}.${parts[2]}` : value;
  }
  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify(savedWorks)); return true; }
    catch (_) { return false; }
  }
  function normalizedAngle(value) {
    return ((Math.round(value) % 360) + 360) % 360;
  }
  function nearestFrontAngle() {
    return Math.round(angle / 360) * 360;
  }
  function setAngle(next, nextTilt = tilt) {
    // Keep the raw angle continuous so passing 0° never reverses the animation.
    angle = Math.round(next);
    tilt = Math.max(-90, Math.min(90, Math.round(nextTilt)));
    viewerObject.style.setProperty('--viewer-angle', `${normalizedAngle(angle)}deg`);
    viewerObject.dataset.angle = String(normalizedAngle(angle));
    $('#viewer-object').style.transform = `rotateX(${tilt}deg) rotateY(${angle}deg)`;
    $('#angle-value').textContent = `水平 ${normalizedAngle(angle)}° · 上下 ${tilt > 0 ? '+' : ''}${tilt}°`;
  }
  function validThickness(value) {
    const n = Number(value);
    return Number.isFinite(n) && n >= 1 && n <= 20 ? n : null;
  }
  function applyThickness(mm) {
    $('#viewer-object').style.setProperty('--standee-depth', `${mm * 3}px`);
  }
  function workThickness(work) {
    return validThickness(work.sample ? demoThickness[work.id] : work.thickness) || 3;
  }
  function setButtonBounds(input, minus, plus, fallback) {
    const value = input.value === '' ? fallback : validThickness(input.value);
    const bounded = value === null ? fallback : value;
    minus.disabled = bounded <= 1;
    plus.disabled = bounded >= 20;
  }
  function refreshWorkControls(work, source) {
    const thickness = workThickness(work);
    if (current && current.id === work.id) {
      const input = $('#viewer-thickness');
      if (input !== source) input.value = String(thickness);
      setButtonBounds(input, $('#viewer-thickness-minus'), $('#viewer-thickness-plus'), thickness);
      applyThickness(thickness);
      updateViewerMeasurement(work);
    }
    document.querySelectorAll('#work-grid .work-card[data-work-id]').forEach(article => {
      if (article.dataset.workId !== String(work.id)) return;
      const input = article.querySelector('.card-thickness-input');
      if (!input) return;
      if (input !== source) input.value = String(thickness);
      setButtonBounds(input, article.querySelector('.thickness-minus'), article.querySelector('.thickness-plus'), thickness);
    });
  }
  function saveWorkThickness(work, thickness, status) {
    let saved = true;
    if (work.sample) {
      demoThickness[work.id] = thickness;
      try { localStorage.setItem(demoThicknessKey, JSON.stringify(demoThickness)); }
      catch (_) { saved = false; }
    } else {
      work.thickness = thickness;
      saved = persist();
    }
    if (status) status.textContent = saved ? '' : '無法保存設定，但仍可繼續預覽。';
    return saved;
  }
  function bindWorkStepper(input, minus, plus, getWork, status) {
    function commit() {
      const work = getWork();
      if (!work) return;
      const value = input.value === '' ? null : validThickness(input.value);
      if (value === null) {
        status.textContent = '請輸入 1 至 20 mm 的數值。';
        setButtonBounds(input, minus, plus, workThickness(work));
        return;
      }
      saveWorkThickness(work, value, status);
      refreshWorkControls(work, input);
      if (current.id === work.id && normalizedAngle(angle) === 0) setAngle(angle + 35, tilt);
    }
    input.addEventListener('input', commit);
    input.addEventListener('blur', () => {
      const work = getWork();
      if (!work) return;
      const raw = input.value.trim();
      const parsed = raw === '' ? NaN : Number(raw);
      const clamped = Number.isFinite(parsed) ? Math.max(1, Math.min(20, parsed)) : workThickness(work);
      if (validThickness(raw) === null || raw === '') {
        input.value = String(clamped);
        saveWorkThickness(work, clamped, status);
        refreshWorkControls(work, input);
        if (current.id === work.id && normalizedAngle(angle) === 0) setAngle(angle + 35, tilt);
      } else {
        input.value = String(parsed);
        setButtonBounds(input, minus, plus, workThickness(work));
      }
    });
    function step(delta) {
      const work = getWork();
      if (!work) return;
      const value = input.value === '' ? null : validThickness(input.value);
      const next = Math.max(1, Math.min(20, Math.round(((value === null ? workThickness(work) : value) + delta) * 10) / 10));
      input.value = String(next);
      commit();
    }
    minus.addEventListener('click', () => step(-0.5));
    plus.addEventListener('click', () => step(0.5));
  }
  function validDimension(raw) {
    if (raw === null || raw === undefined || String(raw).trim() === '') return null;
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0.1 && n <= 200 ? n : null;
  }
  function workDimension(work, axis) {
    const source = work.sample ? (demoDimensions[work.id] || {}) : work;
    return validDimension(source[axis + 'Cm']);
  }
  function apparelValue(work, key) {
    const source = work.sample ? (demoDimensions[work.id] || {}) : work;
    return typeof source[key] === 'string' ? source[key] : '';
  }
  function updateViewerMeasurement(work) {
    const details = [];
    if (work.category === 'acrylic') details.push(`厚度 ${workThickness(work)} mm`);
    if (work.category !== 'apparel') {
      const width = workDimension(work, 'width');
      const height = workDimension(work, 'height');
      if (width !== null && height !== null) details.push(`尺寸 ${width} × ${height} cm`);
      else if (width !== null) details.push(`寬 ${width} cm，高未填`);
      else if (height !== null) details.push(`寬未填，高 ${height} cm`);
    }
    viewerMeasurement.textContent = details.join(' · ');
    viewerMeasurement.hidden = details.length === 0;
  }
  function refreshApparelFields(work, source) {
    if (current && current.id === work.id) {
      for (const key of ['apparelSize', 'apparelNotes']) {
        const input = $('#viewer-' + (key === 'apparelSize' ? 'apparel-size' : 'apparel-notes'));
        if (input !== source) input.value = apparelValue(work, key);
      }
    }
    document.querySelectorAll('#work-grid .work-card[data-work-id]').forEach(article => {
      if (article.dataset.workId !== String(work.id)) return;
      article.querySelectorAll('[data-apparel-field]').forEach(input => {
        if (input !== source) input.value = apparelValue(work, input.dataset.apparelField);
      });
    });
  }
  function bindApparelField(input, key, getWork, status) {
    input.addEventListener('input', () => {
      const work = getWork();
      if (!work || work.category !== 'apparel') return;
      let saved = true;
      if (work.sample) {
        if (!demoDimensions[work.id] || typeof demoDimensions[work.id] !== 'object') demoDimensions[work.id] = {};
        demoDimensions[work.id][key] = input.value;
        try { localStorage.setItem(demoDimensionsKey, JSON.stringify(demoDimensions)); } catch (_) { saved = false; }
      } else {
        work[key] = input.value;
        saved = persist();
      }
      status.textContent = saved ? '' : '無法保存服飾資訊，但仍可繼續預覽。';
      refreshApparelFields(work, input);
    });
  }
  function applyDimensions(work) {
    const width = workDimension(work, 'width');
    const height = workDimension(work, 'height');
    const obj = $('#viewer-object');
    const hasDimensions = work.category === 'acrylic' && width !== null && height !== null;
    obj.classList.toggle('has-dimensions', hasDimensions);
    if (hasDimensions) {
      const ratio = width / height;
      const availableWidth = obj.clientWidth * 0.72;
      const availableHeight = obj.clientHeight * (window.matchMedia('(max-width: 650px)').matches ? 0.59 : 0.62);
      const fittedHeight = Math.min(availableHeight, availableWidth / ratio);
      obj.style.setProperty('--art-ratio', String(ratio));
      obj.style.setProperty('--art-width', `${fittedHeight * ratio}px`);
      obj.style.setProperty('--art-height', `${fittedHeight}px`);
    } else {
      obj.style.removeProperty('--art-ratio');
      obj.style.removeProperty('--art-width');
      obj.style.removeProperty('--art-height');
    }
    if (current && current.id === work.id) updateViewerMeasurement(work);
  }
  function refreshDimensions(work, source) {
    const width = workDimension(work, 'width');
    const height = workDimension(work, 'height');
    if (current && current.id === work.id) {
      for (const [axis, value] of [['width', width], ['height', height]]) {
        const input = $('#viewer-' + axis);
        if (input !== source) input.value = value === null ? '' : String(value);
      }
      applyDimensions(work);
    }
    document.querySelectorAll('#work-grid .work-card[data-work-id]').forEach(article => {
      if (article.dataset.workId !== String(work.id)) return;
      for (const [axis, value] of [['width', width], ['height', height]]) {
        const input = article.querySelector('.card-dimensions-input[data-axis="' + axis + '"]');
        if (input && input !== source) input.value = value === null ? '' : String(value);
      }
    });
  }
  function saveDimension(work, axis, value, status) {
    let saved = true;
    if (work.sample) {
      if (!demoDimensions[work.id] || typeof demoDimensions[work.id] !== 'object') demoDimensions[work.id] = {};
      if (value === null) delete demoDimensions[work.id][axis + 'Cm'];
      else demoDimensions[work.id][axis + 'Cm'] = value;
      try { localStorage.setItem(demoDimensionsKey, JSON.stringify(demoDimensions)); } catch (_) { saved = false; }
    } else {
      if (value === null) delete work[axis + 'Cm'];
      else work[axis + 'Cm'] = value;
      saved = persist();
    }
    status.textContent = saved ? '' : '無法保存尺寸，但仍可繼續預覽。';
  }
  function bindDimension(input, axis, getWork, status) {
    input.addEventListener('input', () => {
      const work = getWork();
      if (!work) return;
      const raw = input.value.trim();
      const value = validDimension(raw);
      if (raw !== '' && value === null) { status.textContent = '請輸入 0.1 至 200 cm，或留空。'; return; }
      saveDimension(work, axis, value, status);
      refreshDimensions(work, input);
    });
    input.addEventListener('blur', () => {
      const work = getWork();
      if (!work) return;
      const raw = input.value.trim();
      if (raw !== '' && validDimension(raw) === null) {
        const value = workDimension(work, axis);
        input.value = value === null ? '' : String(value);
        status.textContent = '';
      }
    });
  }
  if ('ResizeObserver' in window) new ResizeObserver(() => { if (current) applyDimensions(current); }).observe($('#viewer-object'));
  else window.addEventListener('resize', () => { if (current) applyDimensions(current); });
  bindDimension($('#viewer-width'), 'width', () => current, $('#dimensions-error'));
  bindDimension($('#viewer-height'), 'height', () => current, $('#dimensions-error'));
  function updateFormThicknessVisibility() {
    const isAcrylic = form.elements.category.value === 'acrylic';
    const isApparel = form.elements.category.value === 'apparel';
    $('#form-thickness-field').hidden = !isAcrylic;
    form.elements.thickness.required = isAcrylic;
    form.elements.thickness.disabled = !isAcrylic;
    formDimensionControl.hidden = isApparel;
    formDimensionControl.disabled = isApparel;
    formApparelControl.hidden = !isApparel;
    formApparelControl.querySelectorAll('input, textarea').forEach(input => { input.disabled = !isApparel; });
  }
  const formThickness = $('#form-thickness');
  const formMinus = $('#form-thickness-minus');
  const formPlus = $('#form-thickness-plus');
  function refreshFormBounds() { setButtonBounds(formThickness, formMinus, formPlus, 3); }
  function stepForm(delta) {
    const value = formThickness.value === '' ? null : validThickness(formThickness.value);
    formThickness.value = String(Math.max(1, Math.min(20, Math.round(((value === null ? 3 : value) + delta) * 10) / 10)));
    formThickness.dispatchEvent(new Event('input', { bubbles: true }));
  }
  formThickness.addEventListener('input', refreshFormBounds);
  formMinus.addEventListener('click', () => stepForm(-0.5));
  formPlus.addEventListener('click', () => stepForm(0.5));
  bindWorkStepper($('#viewer-thickness'), $('#viewer-thickness-minus'), $('#viewer-thickness-plus'), () => current, $('#thickness-error'));
  bindApparelField($('#viewer-apparel-size'), 'apparelSize', () => current, viewerApparelControl.querySelector('.apparel-size-error'));
  bindApparelField($('#viewer-apparel-notes'), 'apparelNotes', () => current, viewerApparelControl.querySelector('.apparel-size-error'));
  form.elements.category.addEventListener('change', updateFormThicknessVisibility);
  updateFormThicknessVisibility();
  refreshFormBounds();
  function selectWork(work, scroll = false) {
    current = work;
    viewerSpecs.open = false;
    const isApparel = work.category === 'apparel';
    viewerDimensionControl.hidden = isApparel;
    viewerApparelControl.hidden = !isApparel;
    $('#dimensions-help').textContent = work.category === 'acrylic'
      ? '輸入 0.1–200 cm；填入寬和高後，立牌依比例呈現，並非實際大小。'
      : '輸入 0.1–200 cm，記錄作品尺寸。';
    $('#viewer-apparel-size').value = apparelValue(work, 'apparelSize');
    $('#viewer-apparel-notes').value = apparelValue(work, 'apparelNotes');
    viewerApparelControl.querySelector('.apparel-size-error').textContent = '';
    $('#dimensions-error').textContent = '';
    const width = workDimension(work, 'width');
    const height = workDimension(work, 'height');
    $('#viewer-width').value = width === null ? '' : String(width);
    $('#viewer-height').value = height === null ? '' : String(height);
    applyDimensions(work);
    const isAcrylic = work.category === 'acrylic';
    stage.classList.toggle('is-standee', isAcrylic);
    $('#viewer-object').classList.toggle('is-standee', isAcrylic);
    $('#viewer-hardware-options').hidden = !isAcrylic;
    $('#thickness-control').hidden = !isAcrylic;
    $('#thickness-error').textContent = '';
    const thickness = workThickness(work);
    $('#viewer-thickness').value = String(thickness);
    setButtonBounds($('#viewer-thickness'), $('#viewer-thickness-minus'), $('#viewer-thickness-plus'), thickness);
    applyThickness(thickness);
    document.querySelectorAll('.standee-edge, .standee-reverse').forEach(layer => { layer.src = work.image; });
    $('#viewer-image').src = work.image;
    try {
      const absoluteImage = standaloneMasks[work.image] || new URL(work.image, document.baseURI).href;
      viewerObject.style.setProperty('--standee-mask', `url(${JSON.stringify(absoluteImage)})`);
    } catch (_) {
      viewerObject.style.removeProperty('--standee-mask');
    }
    viewerObject.style.removeProperty('--source-ratio');
    updateSourceRatio();
    $('#viewer-image').alt = `${work.name}${work.sample ? '，示意作品' : ''}`;
    $('#viewer-title').textContent = work.name;
    $('#viewer-category').textContent = categories[work.category] || work.category;
    $('#viewer-date').textContent = formatDate(work.date);
    $('#viewer-index').textContent = String(works.findIndex(item => item.id === work.id) + 1).padStart(2, '0');
    $('#viewer-note').textContent = work.category === 'acrylic' ? '依平面圖片模擬立牌與底座；背面以柔霧和光澤呈現鏡像示意，厚度並非精確比例。' : work.sample ? '示意作品。旋轉效果由平面圖片模擬，背面為鏡像示意。' : (work.description ? `${work.description}・旋轉效果由平面圖片模擬，背面為鏡像示意。` : '旋轉效果由平面圖片模擬，背面為鏡像示意。');
    setAngle(nearestFrontAngle(), 0);
    renderGrid();
    if (scroll) $('#viewer-stage').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function renderGrid() {
    const grid = $('#work-grid');
    grid.replaceChildren();
    const visible = works.filter(work => activeFilter === 'all' || work.category === activeFilter);
    $('#work-count').textContent = String(visible.length).padStart(2, '0');
    if (!visible.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = '這個分類還沒有作品，新增一件吧。';
      grid.append(empty);
      return;
    }
    visible.forEach((work) => {
      const article = document.createElement('article');
      article.className = `work-card${current && current.id === work.id ? ' is-selected' : ''}`;
      article.dataset.workId = String(work.id);
      const select = document.createElement('button');
      select.type = 'button';
      select.className = 'work-select';
      select.setAttribute('aria-label', `查看 ${work.name}${work.sample ? '，示意作品' : ''}`);
      const imageWrap = document.createElement('div');
      imageWrap.className = `work-card-image category-${work.category}`;
      const img = document.createElement('img');
      img.src = work.image;
      if (work.provided) img.classList.add('provided-art');
      img.alt = '';
      img.loading = 'lazy';
      imageWrap.append(img);
      const meta = document.createElement('div');
      meta.className = 'work-card-meta';
      const top = document.createElement('div');
      top.className = 'work-card-topline';
      const cat = document.createElement('span');
      cat.textContent = categories[work.category] || work.category;
      const index = document.createElement('span');
      index.textContent = `NO. ${String(works.indexOf(work) + 1).padStart(2, '0')}`;
      top.append(cat, index);
      const name = document.createElement('h3');
      name.className = 'work-card-name';
      name.textContent = work.name;
      const date = document.createElement('p');
      date.className = 'work-card-date';
      date.textContent = `${formatDate(work.date)}${work.provided ? ' / 立牌效果示範' : work.sample ? ' / 示意作品' : ''}`;
      meta.append(top, name, date);
      select.append(imageWrap, meta);
      select.addEventListener('click', () => selectWork(work, true));
      article.append(select);
      const cardSpecs = makeSpecificationDetails('尺寸與規格');
      cardSpecs.classList.add('card-specifications');
      if (work.category === 'acrylic') {
        const thickness = document.createElement('div');
        thickness.className = 'card-thickness';
        const inputId = `card-thickness-${works.indexOf(work)}`;
        const label = document.createElement('label');
        label.htmlFor = inputId;
        label.textContent = '立牌厚度';
        const stepper = document.createElement('div');
        stepper.className = 'thickness-stepper';
        const minus = document.createElement('button');
        minus.type = 'button';
        minus.className = 'thickness-minus';
        minus.setAttribute('aria-label', `減少 ${work.name} 的厚度`);
        minus.textContent = '−';
        const input = document.createElement('input');
        input.id = inputId;
        input.className = 'card-thickness-input';
        input.type = 'number';
        input.min = '1'; input.max = '20'; input.step = 'any';
        input.inputMode = 'decimal';
        input.value = String(workThickness(work));
        input.setAttribute('aria-label', `${work.name} 的立牌厚度（毫米）`);
        const unit = document.createElement('span');
        unit.className = 'thickness-unit';
        unit.textContent = 'mm';
        const plus = document.createElement('button');
        plus.type = 'button';
        plus.className = 'thickness-plus';
        plus.setAttribute('aria-label', `增加 ${work.name} 的厚度`);
        plus.textContent = '+';
        const status = document.createElement('span');
        status.className = 'card-thickness-error';
        status.setAttribute('role', 'status');
        status.setAttribute('aria-live', 'polite');
        stepper.append(minus, input, unit, plus);
        thickness.append(label, stepper, status);
        bindWorkStepper(input, minus, plus, () => work, status);
        setButtonBounds(input, minus, plus, workThickness(work));
        cardSpecs.append(thickness);
      }
      if (work.category === 'apparel') {
        const apparel = document.createElement('div');
        apparel.className = 'apparel-specification card-apparel-specification';
        const status = document.createElement('span');
        status.className = 'apparel-size-error';
        status.setAttribute('role', 'status');
        status.setAttribute('aria-live', 'polite');
        for (const [key, text, placeholder] of [['apparelSize', '服飾尺碼', '例如：S、M、L 或均碼'], ['apparelNotes', '版型與備註', '例如：寬鬆版型、偏大一號']]) {
          const label = document.createElement('label');
          label.textContent = text;
          const input = document.createElement(key === 'apparelNotes' ? 'textarea' : 'input');
          if (key === 'apparelNotes') input.rows = 2;
          else input.type = 'text';
          input.dataset.apparelField = key;
          input.maxLength = key === 'apparelNotes' ? 200 : 80;
          input.placeholder = placeholder;
          input.value = apparelValue(work, key);
          input.setAttribute('aria-label', `${work.name} 的${text}`);
          label.append(input); apparel.append(label);
          bindApparelField(input, key, () => work, status);
        }
        apparel.append(status); cardSpecs.append(apparel);
      } else {
        const dimensions = document.createElement('div');
        dimensions.className = 'card-dimensions';
        const dimHeading = document.createElement('span');
        dimHeading.className = 'card-dimensions-heading';
        dimHeading.textContent = '尺寸（選填）';
        dimensions.append(dimHeading);
        const dimStatus = document.createElement('span');
        dimStatus.className = 'card-dimensions-error';
        dimStatus.setAttribute('role', 'status');
        dimStatus.setAttribute('aria-live', 'polite');
        for (const [axis, text] of [['width', '寬'], ['height', '高']]) {
          const label = document.createElement('label');
          label.append(document.createTextNode(text));
          const input = document.createElement('input');
          input.className = 'card-dimensions-input';
          input.dataset.axis = axis;
          input.type = 'number'; input.min = '0.1'; input.max = '200'; input.step = 'any'; input.inputMode = 'decimal';
          input.placeholder = axis === 'width' ? '6' : '10';
          input.setAttribute('aria-label', `${work.name} 的${text}度（公分）`);
          const value = workDimension(work, axis);
          input.value = value === null ? '' : String(value);
          const unit = document.createElement('span'); unit.textContent = 'cm'; unit.setAttribute('aria-hidden', 'true');
          label.append(input, unit); dimensions.append(label);
          bindDimension(input, axis, () => work, dimStatus);
        }
        const dimHelp = document.createElement('small');
        dimHelp.className = 'card-dimensions-help';
        dimHelp.textContent = work.category === 'acrylic'
          ? '可填 0.1–200 cm，例如 6 × 10；預覽依比例顯示。'
          : '可填 0.1–200 cm，例如 6 × 10。';
        dimensions.append(dimHelp, dimStatus); cardSpecs.append(dimensions);
      }
      article.append(cardSpecs);
      if (!work.sample) {
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'delete-work';
        remove.textContent = '刪除';
        remove.setAttribute('aria-label', `刪除 ${work.name}`);
        remove.addEventListener('click', () => {
          if (!window.confirm(`確定刪除「${work.name}」？`)) return;
          savedWorks = savedWorks.filter(item => item.id !== work.id);
          works = [...savedWorks, ...sampleWorks];
          persist();
          if (current.id === work.id) selectWork(works[0]); else renderGrid();
        });
        article.append(remove);
      }
      grid.append(article);
    });
  }
  $('#filter-buttons').addEventListener('click', event => {
    const button = event.target.closest('button[data-filter]');
    if (!button) return;
    activeFilter = button.dataset.filter;
    $('#filter-buttons').querySelectorAll('button[data-filter]').forEach(item => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    renderGrid();
  });
  $('#front-view').addEventListener('click', () => setAngle(0, 0));
  $('#back-view').addEventListener('click', () => setAngle(180, 0));
  $('#rotate-left').addEventListener('click', () => setAngle(angle - 15));
  $('#rotate-right').addEventListener('click', () => setAngle(angle + 15));
  $('#rotate-up').addEventListener('click', () => setAngle(angle, tilt - 10));
  $('#rotate-down').addEventListener('click', () => setAngle(angle, tilt + 10));
  $('#reset-angle').addEventListener('click', () => setAngle(nearestFrontAngle(), 0));
  let dragFrame = 0;
  let pendingDrag = null;
  function flushDrag() {
    dragFrame = 0;
    if (!pendingDrag) return;
    const next = pendingDrag;
    pendingDrag = null;
    setAngle(next.angle, next.tilt);
  }
  function endDrag(event) {
    if (!dragStart || (event && event.pointerId !== undefined && event.pointerId !== dragStart.pointerId)) return;
    if (dragFrame) { cancelAnimationFrame(dragFrame); dragFrame = 0; }
    flushDrag();
    const pointerId = dragStart.pointerId;
    dragStart = null;
    stage.classList.remove('is-dragging');
    if (stage.hasPointerCapture(pointerId)) {
      try { stage.releasePointerCapture(pointerId); } catch (_) {}
    }
  }
  stage.addEventListener('pointerdown', event => {
    if (dragStart || event.isPrimary === false || (event.pointerType === 'mouse' && event.button !== 0)) return;
    event.preventDefault();
    stage.focus({ preventScroll: true });
    dragStart = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, angle, tilt };
    try { stage.setPointerCapture(event.pointerId); } catch (_) { dragStart = null; return; }
    stage.classList.add('is-dragging');
  });
  stage.addEventListener('pointermove', event => {
    if (!dragStart || event.pointerId !== dragStart.pointerId) return;
    if (event.pointerType === 'mouse' && event.buttons === 0) { endDrag(event); return; }
    const dx = event.clientX - dragStart.x;
    const dy = event.clientY - dragStart.y;
    dragStart.x = event.clientX;
    dragStart.y = event.clientY;
    dragStart.angle += dx * 0.28;
    dragStart.tilt = Math.max(-90, Math.min(90, dragStart.tilt - dy * 0.18));
    pendingDrag = { angle: dragStart.angle, tilt: dragStart.tilt };
    if (!dragFrame) dragFrame = requestAnimationFrame(flushDrag);
  });
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('lostpointercapture', endDrag);
  window.addEventListener('pointerup', endDrag, true);
  window.addEventListener('pointercancel', endDrag, true);
  stage.addEventListener('dragstart', event => event.preventDefault());
  stage.addEventListener('selectstart', event => event.preventDefault());
  window.addEventListener('blur', () => endDrag());
  document.addEventListener('visibilitychange', () => { if (document.hidden) endDrag(); });
  stage.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); setAngle(angle - 15); }
    if (event.key === 'ArrowRight') { event.preventDefault(); setAngle(angle + 15); }
    if (event.key === 'ArrowUp') { event.preventDefault(); setAngle(angle, tilt - 10); }
    if (event.key === 'ArrowDown') { event.preventDefault(); setAngle(angle, tilt + 10); }
  });
  function openDialog() {
    error.textContent = '';
    formSpecs.open = false;
    if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
  }
  function closeDialog() {
    if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open');
  }
  $('#add-work').addEventListener('click', openDialog);
  $('#upload-trigger').addEventListener('click', openDialog);
  $('#close-dialog').addEventListener('click', closeDialog);
  $('#cancel-dialog').addEventListener('click', closeDialog);
  function readImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('無法讀取圖片，請再試一次。'));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error('無法開啟這張圖片，請選擇其他圖片。'));
        image.onload = () => {
          try {
            const ratio = Math.min(1, 1200 / Math.max(image.width, image.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(image.width * ratio));
            canvas.height = Math.max(1, Math.round(image.height * ratio));
            canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL('image/webp', 0.84));
          } catch (_) { reject(new Error('無法處理這張圖片，請選擇其他圖片。')); }
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    error.textContent = '';
    const data = new FormData(form);
    const file = data.get('image');
    if (!file || !file.size || !file.type.startsWith('image/')) { error.textContent = '請選擇一張圖片。'; return; }
    try {
      const image = await readImage(file);
      const work = {
        id: `work-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: String(data.get('name') || '').trim(),
        category: String(data.get('category') || 'acrylic'),
        date: String(data.get('date') || ''),
        description: String(data.get('description') || '').trim(),
        thickness: String(data.get('category')) === 'acrylic' ? (validThickness(data.get('thickness')) || 3) : null,
        widthCm: String(data.get('category')) === 'apparel' ? null : validDimension(data.get('width')),
        heightCm: String(data.get('category')) === 'apparel' ? null : validDimension(data.get('height')),
        apparelSize: String(data.get('category')) === 'apparel' ? String(data.get('apparelSize') || '').trim() : '',
        apparelNotes: String(data.get('category')) === 'apparel' ? String(data.get('apparelNotes') || '').trim() : '',
        image, sample: false
      };
      if (!work.name) { error.textContent = '請填寫作品名稱。'; return; }
      savedWorks.unshift(work);
      works = [...savedWorks, ...sampleWorks];
      if (!persist()) {
        savedWorks.shift(); works = [...savedWorks, ...sampleWorks];
        error.textContent = '儲存空間不足，請使用較小的圖片或刪除部分作品後重試。';
        return;
      }
      activeFilter = 'all';
      $('#filter-buttons').querySelectorAll('button[data-filter]').forEach(item => {
        const active = item.dataset.filter === 'all';
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      form.reset(); updateFormThicknessVisibility(); refreshFormBounds(); closeDialog(); selectWork(work, true);
    } catch (e) { error.textContent = e.message || '新增失敗，請再試一次。'; }
  });
  selectWork(current);
})();




