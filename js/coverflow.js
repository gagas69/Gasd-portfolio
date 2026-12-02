/* =============================================
   CARROUSEL 3D DES CRÉATIONS (page creations.html)
   ============================================= */
(function () {
  const stage = document.getElementById('cfStage');
  const track = document.getElementById('cfTrack');
  if (!stage || !track) return;

  let projects = window.GASD_PROJECTS || [];

  const tagEl = document.getElementById('cfTag');
  const titleEl = document.getElementById('cfTitle');
  const descEl = document.getElementById('cfDesc');
  const openEl = document.getElementById('cfOpen');
  const filters = document.querySelectorAll('.cf-filter');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let filter = 'all';
  let list = [];
  let cards = [];
  let current = 0;

  function cardHTML(p) {
    const label = p.type === 'video' ? 'Vidéo' : 'DA';
    return `
      <img src="${p.img}" alt="${p.title}" loading="lazy" draggable="false">
      ${p.preview ? `<video muted playsinline loop preload="none" data-src="${p.preview}" aria-hidden="true"></video>` : ''}
      <span class="cf-card-badge">${p.pinned ? 'Épinglé · ' : ''}${p.type === 'video' ? '▶ ' : ''}${label}</span>
      <div class="cf-card-caption">
        <strong>${p.title}</strong>
        <span>${p.tag}</span>
      </div>`;
  }

  function build() {
    list = filter === 'all' ? projects : projects.filter(p => p.type === filter);
    track.innerHTML = '';
    cards = list.map((p, i) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'cf-card';
      el.innerHTML = cardHTML(p);
      el.addEventListener('click', () => {
        if (moved) return;
        if (i === current) openProject(p);
        else go(i);
      });
      track.appendChild(el);
      return el;
    });
    current = 0;
    layout();
  }

  function offsetOf(i) {
    const n = list.length;
    let o = i - current;
    if (n > 2) {
      if (o > n / 2) o -= n;
      if (o < -n / 2) o += n;
    }
    return o;
  }

  function layout() {
    const narrow = window.innerWidth < 640;
    const gap = narrow ? 30 : 34;      // % de la largeur d'une carte pour le 1er décalage
    const step = narrow ? 12 : 15;      // décalage pour les suivantes
    cards.forEach((el, i) => {
      const o = offsetOf(i);
      const a = Math.abs(o);
      const s = Math.sign(o);
      const x = a === 0 ? 0 : s * (gap + 34 + (a - 1) * step);
      const rot = a === 0 ? 0 : -s * 38;
      const scale = a === 0 ? 1 : Math.max(0.62, 0.86 - (a - 1) * 0.06);
      el.style.transform = `perspective(1400px) translateX(${x}%) scale(${scale}) rotateY(${rot}deg)`;
      el.style.zIndex = 100 - a;
      el.style.opacity = a > 4 ? 0 : 1;
      el.style.filter = a === 0 ? 'none' : `brightness(${Math.max(0.35, 0.7 - (a - 1) * 0.12)})`;
      el.style.pointerEvents = a > 4 ? 'none' : 'auto';
      el.classList.toggle('is-center', a === 0);
      el.setAttribute('aria-hidden', a > 4 ? 'true' : 'false');
      el.tabIndex = a === 0 ? 0 : -1;

      const v = el.querySelector('video');
      if (v) {
        if (a === 0 && !reduceMotion) {
          if (!v.src) v.src = v.dataset.src;
          v.play().then(() => v.classList.add('is-playing')).catch(() => {});
        } else {
          v.pause();
          v.classList.remove('is-playing');
        }
      }
    });
    updateInfo();
  }

  function updateInfo() {
    const p = list[current];
    if (!p) return;
    tagEl.textContent = (p.type === 'video' ? 'Vidéo · ' : 'Direction artistique · ') + p.tag;
    titleEl.textContent = p.title;
    descEl.textContent = p.desc || '';
    openEl.textContent = p.youtube ? 'Regarder la vidéo' : 'Voir le projet';
    openEl.href = window.gasdProjectHref(p);
  }

  function go(i) {
    const n = list.length;
    current = ((i % n) + n) % n;
    layout();
  }

  function openProject(p) { window.gasdOpenProject(p); }
  openEl.addEventListener('click', e => {
    const p = list[current];
    if (p && p.youtube) { e.preventDefault(); openProject(p); }
  });

  // Flèches
  document.getElementById('cfPrev').addEventListener('click', () => go(current - 1));
  document.getElementById('cfNext').addEventListener('click', () => go(current + 1));

  // Clavier
  document.addEventListener('keydown', e => {
    if (document.getElementById('projectModal')?.classList.contains('active')) return;
    if (e.key === 'ArrowLeft') go(current - 1);
    if (e.key === 'ArrowRight') go(current + 1);
  });

  // Glisser (souris et doigt)
  let startX = null, moved = false;
  stage.addEventListener('pointerdown', e => { startX = e.clientX; moved = false; });
  stage.addEventListener('pointermove', e => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 90) {
      moved = true;
      go(current + (dx < 0 ? 1 : -1));
      startX = e.clientX;
    }
  });
  window.addEventListener('pointerup', () => { startX = null; setTimeout(() => { moved = false; }, 0); });

  // Trackpad (défilement horizontal)
  let wheelLock = false;
  stage.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 12) return;
    e.preventDefault();
    if (wheelLock) return;
    wheelLock = true;
    go(current + (e.deltaX > 0 ? 1 : -1));
    setTimeout(() => { wheelLock = false; }, 380);
  }, { passive: false });

  // Filtres
  filters.forEach(btn => btn.addEventListener('click', () => {
    if (btn.dataset.filter === filter) return;
    filters.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    filter = btn.dataset.filter;
    build();
  }));

  window.addEventListener('resize', layout);

  // Nouvelles vidéos venues de Firebase
  document.addEventListener('gasd:projects-updated', () => {
    const keep = list[current];
    projects = window.GASD_PROJECTS;
    build();
    const idx = list.indexOf(keep);
    if (idx > 0) go(idx);
  });

  build();
})();
