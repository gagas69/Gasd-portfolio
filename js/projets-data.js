/* =============================================
   LISTE DES PROJETS (utilisée par le carrousel
   de creations.html et la page projets.html)
   Pour ajouter un projet, ajoute une ligne ici.
   ============================================= */
(function () {
  const C = 'asset/apercus/cartes/';
  const yt = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

  window.GASD_PROJECTS = [
    // Épinglés, s'affichent en premier et en grand (dans l'ordre de cette liste)
    { type: 'video', pinned: true, title: 'A&T', tag: 'Film de mariage',
      img: C + 'video-a-t.jpg', youtube: 'H675rw55gxo',
      desc: "Le film de mariage de A&T." },
    { type: 'video', pinned: true, title: 'Miss Nord-Pas-de-Calais', tag: '20 portraits des candidates',
      img: C + 'video-miss-npdc.jpg', youtube: 'WoxwVZtWG9o',
      desc: "J'ai réalisé les portraits vidéo des 20 candidates au titre de Miss Nord-Pas-de-Calais, pour Miss France." },
    { type: 'da', title: 'Ville de Wimereux', tag: 'Identité 360°', img: C + 'wimereux-logo.jpg', link: 'projet-da.html?id=wimereux',
      desc: "Nouvelle identité pour la ville. Logo, charte graphique, affiches et réseaux sociaux." },
    { type: 'video', title: 'Le Grand Concert', tag: 'Aftermovie', img: C + 'video-concert.jpg', preview: C + 'video-concert.mp4', youtube: 'Is1u4qPnrp4',
      desc: "L'aftermovie du Grand Concert de Vermelles. La foule, la scène et toute l'énergie de la soirée." },
    { type: 'da', title: 'Le Grand Concert', tag: 'DA globale', img: C + 'concert-logo.jpg', link: 'projet-da.html?id=concert',
      desc: "Toute l'identité du concert de Vermelles, des affiches aux stories jusqu'à la signalétique sur place." },
    { type: 'da', title: 'shotv', tag: 'Brand design', img: C + 'shotv-logo.jpg', link: 'projet-da.html?id=shotv',
      desc: "L'identité et l'habillage des directs pour les clubs de sport amateurs." },
    { type: 'video', title: 'Ville de Wimereux', tag: 'Motion design', img: C + 'video-wimereux.jpg', preview: C + 'video-wimereux.mp4', youtube: 'zrNpk5Nmo9Y',
      desc: "La vidéo qui présente la nouvelle identité de la ville, avec le logo, les couleurs et les typos en mouvement." },
    { type: 'da', title: 'Piko', tag: 'App mobile', img: C + 'piko-logo.jpg', link: 'projet-da.html?id=piko',
      desc: "Une appli de jeux de soirée avec 7 modes et plus de 700 questions. Design et développement." },
    { type: 'da', title: 'Da Adamo', tag: 'Identité 360°', img: C + 'adamo.jpg', link: 'projet-da.html?id=adamo',
      desc: "Une pizzeria sicilienne. Logo, menus, boîtes à pizza, tablier et vidéos courtes." },
    { type: 'video', title: 'Mise en valeur immobilière', tag: 'Captation & montage', img: yt('c3UC8ryNVVY'), youtube: 'c3UC8ryNVVY',
      desc: "Une visite filmée en lumière naturelle, avec des plans fluides pour mettre l'espace en valeur." },
    { type: 'da', title: 'Murs Murs', tag: 'Média archi & design', img: C + 'mursmurs.jpg', link: 'projet-da.html?id=mursmurs',
      desc: "L'identité d'un média en ligne qui parle d'architecture et de design intérieur." },
    { type: 'da', title: 'Pilot', tag: 'App mobile', img: C + 'pilot-logo.jpg', link: 'projet-da.html?id=pilot',
      desc: "Une appli tout-en-un pour gérer la partie admin quand on est freelance." },
    { type: 'da', title: 'Observatoire du Gros Cerveau', tag: 'Identité visuelle', img: C + 'oagc-logo.jpg', link: 'projet-da.html?id=oagc',
      desc: "L'identité de l'Observatoire du Gros Cerveau, un projet d'école autour de l'astronomie." },
    { type: 'video', title: 'shotv', tag: 'Vidéo de présentation', img: C + 'video-shotv.jpg', preview: C + 'video-shotv.mp4', link: 'projet-da.html?id=shotv',
      desc: "La vidéo qui présente shotv, l'outil qui permet aux clubs amateurs de diffuser leurs matchs en direct." }
  ];

  // Aperçus perso pour les vidéos ajoutées via admin.html (clé = id YouTube)
  // Pour en ajouter un, mets l'image dans asset/apercus/cartes/ et ajoute une ligne ici.
  const VIDEO_COVERS = {
    'yBSqxhEgq-U': C + 'video-emmanuel-jerome.jpg',   // Emmanuel & Jérôme
    'gCbhiwsDZ1w': C + 'video-pauline-quentin.jpg',   // Pauline & Quentin
    'joLvFoRDKMg': C + 'video-vanessa-romain.jpg',    // Vanessa & Romain
    'j2ZR2YWlZs4': C + 'video-vanessa-romain.jpg',    // Vanessa & Romain (2e version)
    'EhSuSWEuH88': C + 'video-collection-hiver.jpg',  // Collection hiver, Ô les cœurs
    'LffpUxi3IDI': C + 'video-claire-lucas.jpg',      // Claire & Lucas
    '20b5UfmuO1Q': C + 'video-melanie-antoine.jpg'    // Mélanie & Antoine
  };

  // Vidéos de Firebase à ne pas afficher sur le site (clé = id YouTube)
  const VIDEOS_MASQUEES = [
    'pNki8jWfyGY'   // Six de pique / Mode
  ];

  // Ajoute les vidéos YouTube venues de Firebase (sans doublons)
  window.gasdMergeVideos = function (items) {
    const known = new Set(window.GASD_PROJECTS.map(p => p.youtube).filter(Boolean));
    VIDEOS_MASQUEES.forEach(id => known.add(id));
    const fresh = items.filter(v => v.youtube && !known.has(v.youtube))
      .map(v => ({ type: 'video', img: VIDEO_COVERS[v.youtube] || yt(v.youtube), ...v }));
    window.GASD_PROJECTS = window.GASD_PROJECTS.concat(fresh);
    return fresh.length;
  };

  // Ouvre un projet, page détail ou vidéo YouTube dans la fenêtre
  window.gasdOpenProject = function (p) {
    if (p.youtube) window.openVideo(p.youtube, p.title);
    else if (p.link) window.location.href = p.link;
  };

  window.gasdProjectHref = function (p) {
    return p.link || (p.youtube ? `https://www.youtube.com/watch?v=${p.youtube}` : 'projets.html');
  };

  window.openVideo = function (id, title) {
    const modal = document.getElementById('projectModal');
    const body = document.getElementById('modalBody');
    const t = document.getElementById('modalTitle');
    if (!modal || !body) { window.open(`https://www.youtube.com/watch?v=${id}`, '_blank'); return; }
    t.textContent = title;
    body.innerHTML = `<div class="cf-video-frame"><iframe src="https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="${title}"></iframe></div>`;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  };
})();
