/* =============================================
   PAGE « TOUS LES PROJETS » (projets.html)
   ============================================= */
(function () {
  const grid = document.getElementById('pjGrid');
  if (!grid) return;
  const filters = document.querySelectorAll('.pj-filters .cf-filter');
  const countEl = document.getElementById('pjCount');
  const canHover = window.matchMedia('(hover: hover)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Filtre depuis l'adresse, ex. projets.html?filtre=video
  const params = new URLSearchParams(location.search);
  let filter = ['da', 'video'].includes(params.get('filtre')) ? params.get('filtre') : 'all';

  function render() {
    const all = window.GASD_PROJECTS || [];
    const list = filter === 'all' ? all : all.filter(p => p.type === filter);
    const nb = list.length;
    countEl.textContent = nb + (nb > 1 ? ' projets' : ' projet');
    grid.innerHTML = '';

    list.forEach((p, i) => {
      const a = document.createElement('a');
      a.className = 'pj-card' + (p.pinned ? ' pj-card-pinned' : '');
      a.href = window.gasdProjectHref(p);
      a.style.animationDelay = Math.min(i, 8) * 50 + 'ms';
      a.innerHTML = `
        <div class="pj-media">
          <img src="${p.img}" alt="${p.title}" loading="lazy">
          ${p.preview ? `<video muted playsinline loop preload="none" data-src="${p.preview}" aria-hidden="true"></video>` : ''}
          <span class="pj-badge">${p.pinned ? 'Épinglé · ' : ''}${p.type === 'video' ? '▶ Vidéo' : 'DA'}</span>
          ${p.youtube ? '<span class="pj-play" aria-hidden="true">▶</span>' : ''}
        </div>
        <div class="pj-text">
          <h2>${p.title}</h2>
          <span class="pj-tag">${p.tag}</span>
          <p>${p.desc || ''}</p>
        </div>`;

      a.addEventListener('click', e => {
        if (p.youtube) { e.preventDefault(); window.gasdOpenProject(p); }
      });

      // Extrait vidéo au survol
      const v = a.querySelector('video');
      if (v && canHover && !reduceMotion) {
        a.addEventListener('mouseenter', () => {
          if (!v.src) v.src = v.dataset.src;
          v.play().then(() => v.classList.add('is-playing')).catch(() => {});
        });
        a.addEventListener('mouseleave', () => { v.pause(); v.classList.remove('is-playing'); });
      }
      grid.appendChild(a);
    });
  }

  function setFilter(f) {
    filter = f;
    filters.forEach(b => {
      const on = b.dataset.filter === f;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    const url = new URL(location.href);
    if (f === 'all') url.searchParams.delete('filtre'); else url.searchParams.set('filtre', f);
    history.replaceState(null, '', url);
    render();
  }

  filters.forEach(b => b.addEventListener('click', () => setFilter(b.dataset.filter)));
  document.addEventListener('gasd:projects-updated', render);
  setFilter(filter);
})();
