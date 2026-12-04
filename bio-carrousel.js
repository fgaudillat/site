// Carrousel de photos de la section Bio : glisser du doigt, flèches ou points.
// Pour ajouter une photo : un <figure class="bio-photo"> de plus dans .bio-piste.
(function () {
  const bloc = document.querySelector('.bio-carrousel');
  if (!bloc) return;
  const piste = bloc.querySelector('.bio-piste');
  const photos = Array.from(piste.querySelectorAll('.bio-photo'));
  const points = bloc.querySelector('.bio-points');
  const prec = bloc.querySelector('.bio-prec');
  const suiv = bloc.querySelector('.bio-suiv');
  const en = document.documentElement.lang === 'en';
  if (photos.length < 2) { prec.hidden = suiv.hidden = true; return; }

  const boutons = photos.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bio-point';
    b.setAttribute('aria-label', (en ? 'Photo ' : 'Photo ') + (i + 1));
    b.addEventListener('click', () => aller(i));
    points.append(b);
    return b;
  });

  function actuelle() {
    return Math.round(piste.scrollLeft / piste.clientWidth);
  }
  function aller(i) {
    const n = (i + photos.length) % photos.length;
    piste.scrollTo({ left: n * piste.clientWidth, behavior: 'smooth' });
  }
  function maj() {
    const i = actuelle();
    boutons.forEach((b, j) => b.setAttribute('aria-current', String(j === i)));
  }
  prec.addEventListener('click', () => aller(actuelle() - 1));
  suiv.addEventListener('click', () => aller(actuelle() + 1));
  piste.addEventListener('scroll', () => window.requestAnimationFrame(maj), { passive: true });
  maj();
})();
