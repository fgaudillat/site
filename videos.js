// Section « Extraits » : carrousel de vidéos YouTube (videos.json), avec filtre FR / EN.
// Sur ordinateur : la vidéo se lance avec le son au survol et s'arrête quand la souris sort.
// (Le navigateur bloque le son tant que le visiteur n'a rien cliqué sur la page : d'ici là,
// elle joue en muet avec « Clique pour le son ».) Sur cellulaire : un toucher la lance.
// Tant que personne n'interagit, seule la miniature est chargée (pas de lecteur YouTube).
(function () {
  const piste = document.querySelector('.carrousel-piste');
  if (!piste) return;
  const en = document.documentElement.lang === 'en';
  const racine = en ? '../' : './';
  const filtre = document.querySelector('.filtre-videos');
  const prec = document.querySelector('.carrousel-prec');
  const suiv = document.querySelector('.carrousel-suiv');
  const t = en
    ? { lire: 'Play: ', son: 'Turn sound on', clicSon: 'Click for sound', prec: 'Previous clips', suiv: 'Next clips' }
    : { lire: 'Lire : ', son: 'Activer le son', clicSon: 'Clique pour le son', prec: 'Extraits précédents', suiv: 'Extraits suivants' };
  const survol = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let langueChoisie = en ? 'EN' : 'FR'; // par défaut, la langue de la page

  function el(tag, classe, texte) {
    const n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texte) n.textContent = texte;
    return n;
  }

  // Envoie une commande au lecteur YouTube (pauseVideo, playVideo, unMute…)
  function commande(iframe, func) {
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: [] }), '*');
    }
  }

  function carte(v) {
    const bloc = el('div', 'video');
    const cadre = el('div', 'video-cadre');
    const vignette = el('button', 'video-lecture');
    vignette.type = 'button';
    vignette.setAttribute('aria-label', t.lire + v.titre);
    const img = el('img');
    img.src = 'https://i.ytimg.com/vi/' + v.youtube + '/hqdefault.jpg';
    img.alt = '';
    img.loading = 'lazy';
    vignette.append(img);
    vignette.insertAdjacentHTML('beforeend',
      '<span class="video-play" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>');
    cadre.append(vignette, el('span', 'pastille video-langue', v.langue));
    cadre.insertAdjacentHTML('beforeend',
      '<span class="video-muet" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M23 9l-6 6M17 9l6 6"/></svg>' + t.clicSon + '</span>');

    let iframe = null;
    let pret = false;       // le lecteur a fini de charger
    let enAttente = [];     // commandes à envoyer dès qu'il est prêt

    function creerLecteur(muet) {
      iframe = document.createElement('iframe');
      const p = new URLSearchParams({
        autoplay: '1', mute: muet ? '1' : '0', playsinline: '1', rel: '0',
        loop: '1', playlist: v.youtube, enablejsapi: '1', origin: location.origin,
        controls: '0', modestbranding: '1'
      });
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + v.youtube + '?' + p;
      iframe.title = v.titre;
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.addEventListener('load', () => {
        pret = true;
        enAttente.forEach((f) => commande(iframe, f));
        enAttente = [];
      });
      cadre.insertBefore(iframe, vignette);
    }
    function envoyer(func) {
      if (pret) commande(iframe, func); else enAttente.push(func);
    }
    // Le navigateur n'autorise le son qu'après un premier clic ou toucher sur la page
    function sonPermis() {
      return !!(navigator.userActivation && navigator.userActivation.hasBeenActive);
    }
    function jouer() {
      const son = sonPermis();
      cadre.classList.toggle('muet', !son);
      if (!iframe) creerLecteur(!son);
      else { if (son) envoyer('unMute'); envoyer('playVideo'); }
      cadre.classList.add('en-lecture');
    }
    function arreter() {
      if (iframe) envoyer('pauseVideo');
      cadre.classList.remove('en-lecture');
    }

    if (survol) {
      // Ordinateur : lecture avec le son au survol, pause dès que la souris sort
      bloc.addEventListener('mouseenter', jouer);
      bloc.addEventListener('mouseleave', arreter);
      // Un clic (si le son était encore bloqué) le débloque tout de suite
      vignette.addEventListener('click', () => {
        cadre.classList.remove('muet');
        if (!iframe) creerLecteur(false);
        envoyer('unMute');
        envoyer('playVideo');
        cadre.classList.add('en-lecture');
      });
      vignette.setAttribute('title', t.son);
    } else {
      // Cellulaire / tablette : un toucher lance la vidéo avec le son et les commandes
      vignette.addEventListener('click', () => {
        if (!iframe) creerLecteur(false);
        iframe.src = iframe.src.replace('controls=0', 'controls=1');
        vignette.hidden = true;
      });
    }

    // Remet la carte à zéro (miniature seule), par ex. quand on change de filtre
    function reinitialiser() {
      if (iframe) iframe.remove();
      iframe = null; pret = false; enAttente = [];
      vignette.hidden = false;
      cadre.classList.remove('en-lecture', 'muet');
    }

    bloc.append(cadre);
    return { v, bloc, reinitialiser };
  }


  // Vidéo hébergée sur le site (fichier MP4) : lecteur du navigateur, pas de YouTube
  function carteFichier(v) {
    const bloc = el('div', 'video');
    const cadre = el('div', 'video-cadre');
    const video = document.createElement('video');
    video.src = racine + v.fichier;
    if (v.affiche) video.poster = racine + v.affiche;
    video.preload = 'none';
    video.playsInline = true;
    video.loop = true;
    video.setAttribute('aria-label', v.titre);
    const vignette = el('button', 'video-lecture');
    vignette.type = 'button';
    vignette.setAttribute('aria-label', t.lire + v.titre);
    // la miniature recouvre la vidéo ; elle s'efface pendant la lecture et revient à l'arrêt
    if (v.affiche) {
      const mini = el('img');
      mini.src = racine + v.affiche;
      mini.alt = '';
      mini.loading = 'lazy';
      vignette.append(mini);
    }
    vignette.insertAdjacentHTML('beforeend',
      '<span class="video-play" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>');
    cadre.append(video, vignette, el('span', 'pastille video-langue', v.langue));
    cadre.insertAdjacentHTML('beforeend',
      '<span class="video-muet" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M23 9l-6 6M17 9l6 6"/></svg>' + t.clicSon + '</span>');

    function sonPermis() {
      return !!(navigator.userActivation && navigator.userActivation.hasBeenActive);
    }
    function jouer(avecSon) {
      video.muted = !avecSon;
      cadre.classList.toggle('muet', !avecSon);
      cadre.classList.add('en-lecture');
      video.play().catch(() => {
        // son refusé par le navigateur : on relance en muet
        video.muted = true; cadre.classList.add('muet'); video.play().catch(() => {});
      });
    }
    function arreter() {
      video.pause();
      video.currentTime = 0; // la prochaine lecture repart du début
      cadre.classList.remove('en-lecture');
    }

    if (survol) {
      bloc.addEventListener('mouseenter', () => jouer(sonPermis()));
      bloc.addEventListener('mouseleave', arreter);
      vignette.addEventListener('click', () => jouer(true));
      vignette.setAttribute('title', t.son);
    } else {
      vignette.addEventListener('click', () => {
        vignette.hidden = true;
        video.controls = true;
        jouer(true);
      });
    }

    function reinitialiser() {
      video.pause();
      if (video.currentTime) video.currentTime = 0;
      video.controls = false;
      vignette.hidden = false;
      cadre.classList.remove('en-lecture', 'muet');
    }
    bloc.append(cadre);
    return { v, bloc, reinitialiser };
  }

  function majFleches() {
    const max = piste.scrollWidth - piste.clientWidth;
    prec.disabled = piste.scrollLeft <= 2;
    suiv.disabled = piste.scrollLeft >= max - 2;
    const deborde = max > 2;
    prec.hidden = suiv.hidden = !deborde;
  }
  function pas() {
    const premier = piste.querySelector('.video');
    return premier ? premier.getBoundingClientRect().width + 20 : 300;
  }
  prec.setAttribute('aria-label', t.prec);
  suiv.setAttribute('aria-label', t.suiv);
  prec.addEventListener('click', () => piste.scrollBy({ left: -pas(), behavior: 'smooth' }));
  suiv.addEventListener('click', () => piste.scrollBy({ left: pas(), behavior: 'smooth' }));
  piste.addEventListener('scroll', majFleches, { passive: true });
  window.addEventListener('resize', majFleches);

  fetch(racine + 'videos.json', { cache: 'no-cache' })
    .then((r) => r.json())
    .then((videos) => {
      const cartes = videos.map((v) => (v.fichier ? carteFichier(v) : carte(v)));
      function afficher() {
        cartes.forEach((c) => c.reinitialiser());
        piste.replaceChildren(...cartes
          .filter((c) => !langueChoisie || c.v.langue === langueChoisie)
          .map((c) => c.bloc));
        piste.scrollLeft = 0;
        majFleches();
      }
      const langues = new Set(videos.map((v) => v.langue));
      if (!videos.some((v) => v.langue === langueChoisie)) langueChoisie = '';
      if (filtre && langues.size > 1) {
        filtre.hidden = false;
        filtre.querySelectorAll('button').forEach((b) => {
          b.setAttribute('aria-pressed', String(b.dataset.langue === langueChoisie));
          b.addEventListener('click', () => {
            langueChoisie = b.dataset.langue;
            filtre.querySelectorAll('button').forEach((x) =>
              x.setAttribute('aria-pressed', String(x === b)));
            afficher();
          });
        });
      } else {
        langueChoisie = '';
      }
      afficher();
    })
    .catch(() => {});
})();
