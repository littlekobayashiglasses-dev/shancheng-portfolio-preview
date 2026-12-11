(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const categories = { acrylic: '壓克力立牌', apparel: '印花衣物', mirror: '鏡子' };
  const sampleWorks = [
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
  let current = works[0];
  let activeFilter = 'all';
  let angle = 0;
  let dragStart = null;
  const stage = $('#viewer-stage');
  const dialog = $('#work-dialog');
  const form = $('#work-form');
  const error = $('#form-error');

  function formatDate(value) {
    if (!value) return '日期未填';
    const parts = value.split('-');
    return parts.length === 3 ? `${parts[0]}.${parts[1]}.${parts[2]}` : value;
  }
  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify(savedWorks)); return true; }
    catch (_) { return false; }
  }
  function setAngle(next) {
    angle = Math.max(-55, Math.min(55, Math.round(next)));
    $('#viewer-object').style.transform = `rotateX(-3deg) rotateY(${angle}deg)`;
    $('#angle-value').textContent = `${angle > 0 ? '+' : ''}${angle}°`;
  }
  function selectWork(work, scroll = false) {
    current = work;
    $('#viewer-image').src = work.image;
    $('#viewer-image').alt = `${work.name}${work.sample ? '，示意作品' : ''}`;
    $('#viewer-title').textContent = work.name;
    $('#viewer-category').textContent = categories[work.category] || work.category;
    $('#viewer-date').textContent = formatDate(work.date);
    $('#viewer-index').textContent = String(works.findIndex(item => item.id === work.id) + 1).padStart(2, '0');
    $('#viewer-note').textContent = work.sample ? '示意作品。角度為平面圖片模擬，無法呈現真實側面與背面。' : (work.description ? `${work.description}・角度為平面圖片模擬，無法呈現真實側面與背面。` : '角度為平面圖片模擬，無法呈現真實側面與背面。');
    setAngle(0);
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
      const select = document.createElement('button');
      select.type = 'button';
      select.className = 'work-select';
      select.setAttribute('aria-label', `查看 ${work.name}${work.sample ? '，示意作品' : ''}`);
      const imageWrap = document.createElement('div');
      imageWrap.className = `work-card-image category-${work.category}`;
      const img = document.createElement('img');
      img.src = work.image;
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
      date.textContent = `${formatDate(work.date)}${work.sample ? ' / 示意作品' : ''}`;
      meta.append(top, name, date);
      select.append(imageWrap, meta);
      select.addEventListener('click', () => selectWork(work, true));
      article.append(select);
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
  $('#rotate-left').addEventListener('click', () => setAngle(angle - 15));
  $('#rotate-right').addEventListener('click', () => setAngle(angle + 15));
  $('#reset-angle').addEventListener('click', () => setAngle(0));
  stage.addEventListener('pointerdown', event => {
    if (event.target.closest('button')) return;
    dragStart = { x: event.clientX, angle };
    stage.setPointerCapture(event.pointerId);
    stage.classList.add('is-dragging');
  });
  stage.addEventListener('pointermove', event => {
    if (dragStart) setAngle(dragStart.angle + (event.clientX - dragStart.x) * 0.28);
  });
  const endDrag = () => { dragStart = null; stage.classList.remove('is-dragging'); };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); setAngle(angle - 15); }
    if (event.key === 'ArrowRight') { event.preventDefault(); setAngle(angle + 15); }
  });
  function openDialog() {
    error.textContent = '';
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
        description: String(data.get('description') || '').trim(), image, sample: false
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
      form.reset(); closeDialog(); selectWork(work, true);
    } catch (e) { error.textContent = e.message || '新增失敗，請再試一次。'; }
  });
  selectWork(current);
})();



