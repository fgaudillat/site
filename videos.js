// Section « Extraits » : vidéos YouTube de videos.json, avec filtre FR / EN.
// On n'affiche d'abord que la miniature : le lecteur YouTube (et ses témoins)
// ne se charge que quand le visiteur clique sur Lecture.
(function () {
  const grille = document.querySelector('.grille-videos');
  if (!grille) return;
  const en = document.documentElement.lang === 'en';
  const racine = en ? '../' : './';
  const filtre = document.querySelector('.filtre-videos');
  const t = en ? { lire: 'Play: ' } : { lire: 'Lire : ' };
  // par défaut, on montre les extraits dans la langue de la page
  let langueChoisie = en ? 'EN' : 'FR';

  function el(tag, classe, texte) {
    const n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texte) n.textContent = texte;
    return n;
  }

  function carte(v) {
    const bloc = el('div', 'video');
    const cadre = el('div', 'video-cadre');
    const bouton = el('button', 'video-lecture');
    bouton.type = 'button';
    bouton.setAttribute('aria-label', t.lire + v.titre);
    const img = el('img');
    img.src = 'https://i.ytimg.com/vi/' + v.youtube + '/hqdefault.jpg';
    img.alt = '';
    img.loading = 'lazy';
    bouton.append(img);
    bouton.insertAdjacentHTML('beforeend',
      '<span class="video-play" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>');
    bouton.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + v.youtube + '?autoplay=1&playsinline=1&rel=0';
      f.title = v.titre;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      cadre.replaceChildren(f);
    });
    cadre.append(bouton);
    const legende = el('div', 'video-legende');
    legende.append(el('span', 'video-titre', v.titre), el('span', 'pastille', v.langue));
    bloc.append(cadre, legende);
    return bloc;
  }

  fetch(racine + 'videos.json', { cache: 'no-cache' })
    .then((r) => r.json())
    .then((videos) => {
      const cartes = videos.map((v) => ({ v, n: carte(v) }));
      function afficher() {
        grille.replaceChildren(...cartes
          .filter((c) => !langueChoisie || c.v.langue === langueChoisie)
          .map((c) => c.n));
      }
      const langues = new Set(videos.map((v) => v.langue));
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
