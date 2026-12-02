/**
 * main.js — GasdProduction
 * Animations au scroll, parallax cartes, nav scroll effect
 */

/* =============================================
   0. VIDÉO HERO DE PRÉSENTATION & CONTRÔLE DU SON
   ============================================= */
const prezVideo      = document.getElementById('prez-video');
const soundToggleBtn = document.getElementById('soundToggleBtn');

if (prezVideo && soundToggleBtn) {
  const iconMuted  = soundToggleBtn.querySelector('.sound-icon-muted');
  const waveActive = soundToggleBtn.querySelector('.sound-wave-active');
  const soundLabel = document.getElementById('soundLabel');

  function setSoundState(unmuted) {
    prezVideo.muted = !unmuted;
    if (unmuted) {
      soundToggleBtn.classList.add('sound-on');
      if (iconMuted) iconMuted.style.display = 'none';
      if (waveActive) waveActive.style.display = 'flex';
      if (soundLabel) soundLabel.textContent = 'Son activé';
      prezVideo.volume = 1.0;
      prezVideo.play().catch(() => {});
    } else {
      soundToggleBtn.classList.remove('sound-on');
      if (iconMuted) iconMuted.style.display = 'block';
      if (waveActive) waveActive.style.display = 'none';
      if (soundLabel) soundLabel.textContent = 'Activer le son';
    }
  }

  // Clic sur le bouton pour activer/couper le son
  soundToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setSoundState(prezVideo.muted);
  });

  // Clic sur la vidéo pour basculer le son
  prezVideo.addEventListener('click', () => {
    setSoundState(prezVideo.muted);
  });

  // Autoplay fluide garanti dès le chargement
  prezVideo.muted = true;
  prezVideo.play().catch(() => {});

  // Gestion intelligente : coupe le son si l'utilisateur scrolle en dessous de la vidéo
  window.addEventListener('scroll', () => {
    const rect = prezVideo.getBoundingClientRect();
    if (rect.bottom < 50 && !prezVideo.muted) {
      setSoundState(false);
    }
  }, { passive: true });
}

/* =============================================
   1. SCROLL REVEAL
   Animate elements with class .reveal when visible
   ============================================= */
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      // Ne plus observer une fois visible (perf)
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px'
});

revealElements.forEach(el => revealObserver.observe(el));

/* =============================================
   2. NAV — Apparition au scroll & Navigation Flottante
   ============================================= */
const nav = document.querySelector('.nav');
const videoPrezSection = document.getElementById('video-prez');

if (nav) {
  if (videoPrezSection) {
    // Sur l'accueil avec vidéo : masqué au tout début
    const updateNavVisibility = () => {
      // Dès qu'on scrolle de plus de 120px vers le bas, la barre apparaît
      if (window.scrollY > 120) {
        nav.classList.remove('nav-hidden');
        nav.classList.add('nav-visible');
      } else {
        nav.classList.remove('nav-visible');
        nav.classList.add('nav-hidden');
      }
    };

    window.addEventListener('scroll', updateNavVisibility, { passive: true });
    // Appel immédiat au chargement (au cas où la page est rechargée en position scrollée)
    updateNavVisibility();
  } else {
    // Sur les pages sans vidéo : toujours visible
    nav.classList.remove('nav-hidden');
    nav.classList.add('nav-visible');
  }
}

/* =============================================
   3. SMOOTH SCROLL pour liens ancres
   ============================================= */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const targetId = anchor.getAttribute('href');
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* =============================================
   4. PARALLAX CARTES (éventail)
   Légère rotation 3D au mouvement de la souris
   ============================================= */
const cardFan = document.querySelector('.card-fan');

if (cardFan) {
  let rafId;

  document.addEventListener('mousemove', (e) => {
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      const cx = window.innerWidth  / 2;
      const cy = window.innerHeight / 2;
      const dx = (e.clientX - cx) / cx; // -1 à 1
      const dy = (e.clientY - cy) / cy; // -1 à 1

      // Rotation légère (max 4°)
      const rotX = -dy * 3;
      const rotY =  dx * 4;

      cardFan.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    });
  });

  // Reset au départ de la souris
  document.addEventListener('mouseleave', () => {
    cardFan.style.transform = 'rotateX(0deg) rotateY(0deg)';
  });
}

/* =============================================
   5. ACTIVE NAV LINK (surligne la page courante)
   ============================================= */
const currentPath = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a').forEach(link => {
  const href = link.getAttribute('href');
  if (href === currentPath || (currentPath === '' && href === 'index.html')) {
    link.classList.add('active');
  }
});

/* =============================================
   6. MOBILE HAMBURGER MENU
   ============================================= */
const hamburger = document.querySelector('.nav-hamburger');
const navLinks  = document.querySelector('.nav-links');

if (hamburger && navLinks) {
  hamburger.addEventListener('click', (e) => {
    e.stopPropagation();
    navLinks.classList.toggle('mobile-open');
  });

  // Fermer au clic sur un lien
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('mobile-open');
    });
  });

  // Fermer si clic en dehors
  document.addEventListener('click', (e) => {
    if (nav && !nav.contains(e.target)) {
      navLinks.classList.remove('mobile-open');
    }
  });
}

/* =============================================
   7. ANIMATION TEXTE FLUIDE (Apparition mot par mot)
   ============================================= */
function initHeroWordAnimation() {
  const heroTitles = document.querySelectorAll('.hero-title, .page-hero-title');

  heroTitles.forEach(title => {
    if (title.dataset.animated === 'true') return;
    title.dataset.animated = 'true';

    // Enlever l'animation "fade up" générique
    title.style.opacity = '1';
    title.style.animation = 'none';

    const text = title.textContent.trim();
    // Transforme le texte en enveloppant chaque mot
    title.innerHTML = text.split(/(\s+)/).map(word => {
      if (word.trim() === '') return word;
      return `<span style="display:inline-block; overflow:hidden; vertical-align:bottom; padding:0 3px;"><span class="fluid-word" style="display:inline-block; transform:translateY(110%) rotate(3deg); opacity:0; transform-origin:top left; animation:fluidWord 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards;">${word}</span></span>`;
    }).join('');

    // Décaler l'apparition de chaque mot
    title.querySelectorAll('.fluid-word').forEach((word, index) => {
      word.style.animationDelay = `${0.25 + index * 0.055}s`;
    });
  });
}

// Animation du titre au scroll vers la section hero
const heroSectionEl = document.getElementById('hero');
if (heroSectionEl && document.getElementById('video-prez')) {
  const heroObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        initHeroWordAnimation();
        heroObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  heroObserver.observe(heroSectionEl);
} else {
  initHeroWordAnimation();
}

/* =============================================
   8. BOUTONS MAGNÉTIQUES
   ============================================= */
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    
    // Tire le bouton de 35% vers la souris
    btn.style.transform = `translate(${x * 0.35}px, ${y * 0.35}px)`;
    // Réactivité rapide pour suivre la souris
    btn.style.transition = 'transform 0.05s linear, box-shadow 0.3s, background 0.3s, border-color 0.3s';
  });

  btn.addEventListener('mouseleave', () => {
    // Retour élastique au centre
    btn.style.transform = `translate(0px, 0px)`;
    btn.style.transition = 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s, background 0.3s, border-color 0.3s';
  });
});

/* =============================================
   9. OVERLAY DOSSIER (MODAL)
   ============================================= */
window.openFolder = function(folderId, titleText) {
  const contentNode = document.getElementById('content-' + folderId);
  const modal = document.getElementById('projectModal');
  const modalBody = document.getElementById('modalBody');
  const modalTitle = document.getElementById('modalTitle');

  if (!contentNode || !modal) return;

  // Injection des données
  modalTitle.textContent = titleText;
  modalBody.innerHTML = contentNode.innerHTML;

  // Affichage
  modal.classList.add('active');
  document.body.style.overflow = 'hidden'; // Empêche de scroller la page en dessous
};

window.closeFolder = function() {
  const modal = document.getElementById('projectModal');
  const modalBody = document.getElementById('modalBody');

  if (!modal) return;

  modal.classList.remove('active');
  document.body.style.overflow = ''; // Rétablit le scroll

  // Vide l'intérieur après l'animation pour couper le son des vidéos YouTube
  setTimeout(() => {
    modalBody.innerHTML = '';
  }, 450);
};

// Fermeture avec la touche "Échap"
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (document.getElementById('projectModal')?.classList.contains('active')) {
      window.closeFolder();
    }
  }
});

/* =============================================
   10. HERO "EXPLOSION" IMAGES
   Affiche 5 images à gauche et 5 images à droite (0 derrière le texte)
   ============================================= */
const heroSection = document.getElementById('hero');
if (heroSection) {
  // S'assurer que hero est en position relative
  heroSection.style.position = 'relative';
  
  // Création du conteneur en arrière-plan
  const floatContainer = document.createElement('div');
  floatContainer.className = 'hero-floating-images';
  heroSection.insertBefore(floatContainer, heroSection.firstChild);

  // On utilise 10 images comme demandé ("5 d'un côté 5 de l'autre")
  const imageNames = [
    'image copy.png', 'image copy 2.png', 'image copy 3.png', 
    'image copy 4.png', 'image copy 5.png', 'image copy 6.png', 
    'image copy 7.png', 'image copy 8.png', 'image copy 9.png', 
    'image copy 10.png'
  ];

  // Coordonnées, tailles et rotations strictly FIXES pour un look parfait par défaut
  const defaultPositions = [
    { x: 6, y: 10, rot: -12, size: 65 },   // Image 1 : Gauche Haut
    { x: 88, y: 15, rot: 18, size: 55 },   // Image 2 : Droite Haut
    { x: 18, y: 24, rot: 24, size: 45 },   // Image 3 : Gauche
    { x: 76, y: 28, rot: -14, size: 75 },  // Image 4 : Droite
    { x: 4, y: 38, rot: -8, size: 85 },    // Image 5 : Gauche
    { x: 92, y: 44, rot: 22, size: 50 },   // Image 6 : Droite
    { x: 22, y: 52, rot: 16, size: 55 },   // Image 7 : Gauche
    { x: 78, y: 56, rot: -20, size: 60 },  // Image 8 : Droite
    { x: 8, y: 64, rot: -5, size: 70 },    // Image 9 : Gauche Bas
    { x: 89, y: 68, rot: 12, size: 80 }    // Image 10: Droite Bas
  ];

  // Sur téléphone, les stickers restent en haut et en bas pour ne pas cacher le texte
  const mobilePositions = [
    { x: 4,  y: 4,  rot: -12, size: 46 },
    { x: 26, y: 11, rot: 18,  size: 40 },
    { x: 48, y: 3,  rot: 24,  size: 38 },
    { x: 68, y: 10, rot: -14, size: 48 },
    { x: 84, y: 3,  rot: -8,  size: 44 },
    { x: 6,  y: 85, rot: 22,  size: 42 },
    { x: 28, y: 91, rot: 16,  size: 40 },
    { x: 50, y: 84, rot: -20, size: 44 },
    { x: 70, y: 91, rot: -5,  size: 42 },
    { x: 86, y: 84, rot: 12,  size: 48 }
  ];
  const isPhone = window.matchMedia('(max-width: 600px)').matches;

  imageNames.forEach((imgName, index) => {
    const pos = (isPhone ? mobilePositions : defaultPositions)[index];
    const img = document.createElement('img');
    img.src = encodeURI(`asset/${imgName}`);
    img.className = 'floating-img';
    
    img.style.width = `${pos.size}px`;
    img.style.height = 'auto'; // Garde le ratio originel du PNG
    
    img.style.left = `${pos.x}%`;
    img.style.top = `${pos.y}%`;
    img.style.setProperty('--rot', `${pos.rot}deg`);
    
    // Apparition "pop" cascade pour l'explosion stylée
    img.style.animationDelay = `${0.1 + index * 0.05}s`;
    
    // Rendre l'image déplaçable (Drag & Drop)
    makeDraggable(img);
    
    floatContainer.appendChild(img);
  });
}

// Fonction utilitaire pour rendre un élément "Draggable"
function makeDraggable(el) {
  let isDragging = false;
  let startX, startY;
  let initialLeft, initialTop;

  // Support Souris
  el.addEventListener('mousedown', dragStart);
  document.addEventListener('mousemove', drag);
  document.addEventListener('mouseup', dragEnd);

  // Support Tactile (Mobile)
  el.addEventListener('touchstart', dragStart, {passive: false});
  document.addEventListener('touchmove', drag, {passive: false});
  document.addEventListener('touchend', dragEnd);

  function dragStart(e) {
    if (e.type === 'mousedown' && e.button !== 0) return; // Uniquement le clic gauche
    
    isDragging = true;
    startX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
    startY = e.type.includes('mouse') ? e.clientY : e.touches[0].clientY;

    // Convertir les pourcentages en pixels pour un déplacement sans "saut"
    initialLeft = el.offsetLeft;
    initialTop = el.offsetTop;
    
    // Quand on la prend, elle passe devant tout et perd sa transition CSS temporairement
    el.style.transition = 'none';
    el.style.zIndex = 50;
    el.style.cursor = 'grabbing';
    el.style.transform = `scale(1.1) rotate(0deg)`; // Petit effet gonflé

    if(e.type === 'mousedown') e.preventDefault(); // Évite la sélection de l'image
  }

  function drag(e) {
    if (!isDragging) return;
    
    const clientX = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
    const clientY = e.type.includes('mouse') ? e.clientY : e.touches[0].clientY;

    const dx = clientX - startX;
    const dy = clientY - startY;

    el.style.left = `${initialLeft + dx}px`;
    el.style.top = `${initialTop + dy}px`;
  }

  function dragEnd() {
    if (!isDragging) return;
    isDragging = false;
    
    el.style.cursor = 'grab';
    el.style.zIndex = 10; // Reste au-dessus des images non touchées
    
    // Transition fluide quand on la "lâche"
    el.style.transition = 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    
    // Rotation aléatoire finale comme si elle retombait sur la table
    const rot = (Math.random() - 0.5) * 40;
    el.style.transform = `scale(1) rotate(${rot}deg)`;
  }
}



/* =============================================
   12. DA Navigation
   (Scrapbook retiré, navigation classique)
   ============================================= */

/* --- INTERSECTION OBSERVER POUR LES RÉVÉLATIONS AU SCROLL --- */
window.initLtReveals = function() {
  const elements = document.querySelectorAll('.lt-reveal:not(.in-view)');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.05,
    rootMargin: '0px 0px -30px 0px'
  });
  elements.forEach(el => observer.observe(el));
};

// Initialisation au chargement
document.addEventListener('DOMContentLoaded', window.initLtReveals);
window.initLtReveals();

/* =============================================
   13. TABS SERVICES (Section "Les services")
   Chaque onglet affiche ses propres aperçus
   qui défilent dans la case.
   ============================================= */
(function () {
  const srvTabs = document.querySelectorAll('.srv-tab');
  const srvCard = document.getElementById('srv-card');
  const srvStage = document.getElementById('srv-card-img');
  const srvProject = document.getElementById('srv-card-project');
  const srvDots = document.getElementById('srv-dots');
  const srvBigTitle = document.getElementById('srv-big-title');
  if (!srvTabs.length || !srvCard || !srvStage) return;

  const A = 'asset/apercus/';
  const serviceData = {
    da: {
      color: '#c5cdb0',
      link: 'creations-da.html',
      title: ['Direction', 'artistique.'],
      items: [
        { img: 'asset/apercus/cartes/wimereux-logo.jpg', name: 'Ville de Wimereux', link: 'projet-da.html?id=wimereux' },
        { img: 'asset/apercus/cartes/concert-logo.jpg', name: 'Le Grand Concert', link: 'projet-da.html?id=concert' },
        { img: 'asset/apercus/cartes/shotv-logo.jpg', name: 'shotv', link: 'projet-da.html?id=shotv' },
        { img: 'asset/apercus/cartes/piko-logo.jpg', name: 'Piko', link: 'projet-da.html?id=piko' },
        { img: A + 'da-mursmurs.jpg', name: 'Murs Murs', link: 'projet-da.html?id=mursmurs' },
        { img: A + 'com-pizza.jpg', name: 'Da Adamo', link: 'projet-da.html?id=adamo' },
        { img: 'asset/apercus/cartes/oagc-logo.jpg', name: 'Observatoire du Gros Cerveau', link: 'projet-da.html?id=oagc' }
      ]
    },
    video: {
      color: '#d4b896',
      link: 'creations.html',
      title: ['Vidéo.', ''],
      items: [
        { video: A + 'video-concert.mp4', img: A + 'video-concert.jpg', name: 'Le Grand Concert, aftermovie', link: 'projet-da.html?id=concert' },
        { video: A + 'video-shotv.mp4', img: A + 'video-shotv.jpg', name: 'shotv, vidéo de présentation', link: 'projet-da.html?id=shotv' },
        { video: A + 'video-wimereux.mp4', img: A + 'video-wimereux.jpg', name: 'Ville de Wimereux', link: 'projet-da.html?id=wimereux' },
        { video: A + 'video-bongusto.mp4', img: A + 'video-bongusto.jpg', name: 'Da Adamo, Bon Gusto', link: 'projet-da.html?id=adamo' },
        { video: A + 'video-pilot.mp4', img: A + 'video-pilot.jpg', name: 'Pilot, motion design', link: 'projet-da.html?id=pilot' }
      ]
    },
    comm: {
      color: '#b8cdd8',
      link: 'creations-da.html',
      title: ['Communi-', 'cation.'],
      items: [
        { img: A + 'da-wimereux.jpg', name: 'Wimereux, affiches', link: 'projet-da.html?id=wimereux' },
        { img: A + 'com-post2.jpg', name: 'Le Grand Concert, posts Insta', link: 'projet-da.html?id=concert' },
        { img: A + 'com-shotv1.jpg', name: 'shotv, campagne', link: 'projet-da.html?id=shotv' },
        { img: A + 'com-wimfb.jpg', name: 'Wimereux, page Facebook', link: 'projet-da.html?id=wimereux' },
        { img: A + 'com-post3.jpg', name: 'Le Grand Concert, line-up', link: 'projet-da.html?id=concert' },
        { img: A + 'da-adamo.jpg', name: 'Da Adamo, menus', link: 'projet-da.html?id=adamo' }
      ]
    }
  };

  const DELAY = 3200;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = null;
  let slides = [];
  let index = 0;
  let timer = null;
  let paused = false;
  let visible = true;

  function makeSlide(item) {
    let el;
    if (item.video) {
      el = document.createElement('video');
      el.muted = true;
      el.playsInline = true;
      el.loop = true;
      el.preload = 'none';
      el.poster = item.img;
      el.dataset.src = item.video;
      el.setAttribute('aria-hidden', 'true');
    } else {
      el = document.createElement('img');
      el.src = item.img;
      el.alt = item.name;
      el.loading = 'lazy';
    }
    el.className = 'srv-slide';
    return el;
  }

  function show(i) {
    if (!slides.length) return;
    index = (i + slides.length) % slides.length;
    const item = serviceData[current].items[index];
    slides.forEach((el, n) => {
      const on = n === index;
      el.classList.toggle('is-active', on);
      if (el.tagName === 'VIDEO') {
        if (on) {
          if (!el.src) el.src = el.dataset.src;
          el.currentTime = 0;
          el.play().catch(() => {});
        } else {
          el.pause();
        }
      }
    });
    srvCard.href = item.link;
    if (srvProject) srvProject.textContent = item.name;
    if (srvDots) {
      srvDots.querySelectorAll('.srv-dot').forEach((d, n) => d.classList.toggle('is-active', n === index));
    }
  }

  function restart() {
    clearInterval(timer);
    if (reduceMotion || paused || !visible) return;
    timer = setInterval(() => show(index + 1), DELAY);
  }

  function build(service) {
    current = service;
    const data = serviceData[service];
    srvStage.innerHTML = '';
    slides = data.items.map(makeSlide);
    slides.forEach(el => srvStage.appendChild(el));

    if (srvDots) {
      srvDots.innerHTML = '';
      data.items.forEach((item, n) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'srv-dot';
        dot.setAttribute('aria-label', 'Voir ' + item.name);
        dot.addEventListener('click', e => {
          e.preventDefault();
          e.stopPropagation();
          show(n);
          restart();
        });
        srvDots.appendChild(dot);
      });
    }

    srvCard.style.backgroundColor = data.color;
    if (srvBigTitle) srvBigTitle.innerHTML = data.title.map(t => `<span>${t}</span>`).join('');
    show(0);
    restart();
  }

  srvTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const service = tab.dataset.service;
      if (!serviceData[service] || service === current) return;
      srvTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      srvCard.classList.add('is-switching');
      if (srvBigTitle) srvBigTitle.classList.add('is-switching');
      setTimeout(() => {
        build(service);
        srvCard.classList.remove('is-switching');
        if (srvBigTitle) srvBigTitle.classList.remove('is-switching');
      }, 250);
    });
  });

  // Pause quand la souris est sur la case
  srvCard.addEventListener('mouseenter', () => { paused = true; restart(); });
  srvCard.addEventListener('mouseleave', () => { paused = false; restart(); });

  // Ne tourne que quand la section est à l'écran
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      const active = slides[index];
      if (active && active.tagName === 'VIDEO') visible ? active.play().catch(() => {}) : active.pause();
      restart();
    }).observe(srvCard);
  }

  const startTab = document.querySelector('.srv-tab.active');
  build(startTab && serviceData[startTab.dataset.service] ? startTab.dataset.service : 'da');
})();

/* =============================================
   14. FLÈCHE RETOUR (toujours visible à gauche)
   Revient à la page précédente. Pas affichée sur l'accueil.
   ============================================= */
(function () {
  const path = location.pathname.split('/').pop() || 'index.html';
  if (path === '' || path === 'index.html') return;

  // Si on arrive directement sur la page (pas d'historique), on va à la page « parente »
  const parents = {
    'projet-da.html': 'creations-da.html',
    'creations-da.html': 'creations.html',
    'projets.html': 'creations.html'
  };
  const fallback = parents[path] || 'index.html';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'back-btn';
  btn.setAttribute('aria-label', 'Revenir à la page précédente');
  btn.title = 'Retour';
  btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>';
  btn.addEventListener('click', () => {
    // On revient en arrière seulement si la page d'avant est sur le site
    let fromSite = false;
    try { fromSite = !!document.referrer && new URL(document.referrer).host === location.host; } catch (e) {}
    if (location.protocol === 'file:') fromSite = window.history.length > 1; // test en local sur l'ordi
    if (fromSite) window.history.back();
    else window.location.href = fallback;
  });
  document.body.appendChild(btn);
})();
