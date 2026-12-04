// Barre « En rodage de ma première heure » : se remplit jusqu'à data-cible (en %),
// puis grappille un dixième de temps en temps… sans jamais arriver à 100 %.
(function () {
  const barre = document.querySelector('.rodage-barre');
  if (!barre) return;
  const plein = barre.querySelector('.rodage-plein');
  const etiquette = document.querySelector('.rodage-pourcent');
  const en = document.documentElement.lang === 'en';
  const cible = parseFloat(barre.dataset.cible) || 73;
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
      else setTimeout(grappiller, 2500);
    }
    requestAnimationFrame(pas);
  }
  // Ensuite, ça avance… un tout petit peu
  function grappiller() {
    if (valeur < 99.9) {
      valeur = Math.min(99.9, valeur + 0.1);
      afficher(valeur);
    }
    setTimeout(grappiller, 3500 + Math.random() * 4000);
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
