// Barre « En rodage de ma première heure » : se remplit jusqu'à data-cible (en %) et s'y bloque.
(function () {
  const barre = document.querySelector('.rodage-barre');
  if (!barre) return;
  const plein = barre.querySelector('.rodage-plein');
  const etiquette = document.querySelector('.rodage-pourcent');
  const en = document.documentElement.lang === 'en';
  const cible = parseFloat(barre.dataset.cible) || 26;
  const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let valeur = 0;

  function afficher(v) {
    plein.style.width = v + '%';
    const txt = v.toFixed(1).replace('.', en ? '.' : ',').replace(/[.,]0$/, '');
    etiquette.textContent = en ? txt + '%' : txt + ' %';
    barre.setAttribute('aria-valuenow', String(Math.round(v)));
  }

  if (reduit) { afficher(cible); return; }

  // Remplissage initial, quand la barre devient visible
  function lancer() {
    const debut = performance.now();
    const duree = 2200;
    function pas(t) {
      const p = Math.min(1, (t - debut) / duree);
      valeur = cible * (1 - Math.pow(1 - p, 3));
      afficher(valeur);
      if (p < 1) requestAnimationFrame(pas);
    }
    requestAnimationFrame(pas);
  }
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((e) => {
      if (e.some((x) => x.isIntersecting)) { obs.disconnect(); lancer(); }
    });
    obs.observe(barre);
  } else {
    lancer();
  }
})();
