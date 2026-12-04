// Ouvre une vidéo YouTube dans une fenêtre par-dessus la page, au lieu d'aller sur YouTube.
// Usage : <a href="https://youtu.be/ID" data-video="ID">…</a>
// Sans JavaScript, le lien mène simplement à YouTube.
(function () {
  const liens = document.querySelectorAll('[data-video]');
  if (!liens.length) return;
  const en = document.documentElement.lang === 'en';
  const fermerTxt = en ? 'Close video' : 'Fermer la vidéo';

  const fond = document.createElement('div');
  fond.className = 'lecteur-fond';
  fond.hidden = true;
  fond.setAttribute('role', 'dialog');
  fond.setAttribute('aria-modal', 'true');
  fond.innerHTML =
    '<div class="lecteur-boite">' +
    '<button type="button" class="lecteur-fermer" aria-label="' + fermerTxt + '">' +
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
    '</button><div class="lecteur-cadre"></div></div>';
  document.body.append(fond);
  const cadre = fond.querySelector('.lecteur-cadre');
  const boutonFermer = fond.querySelector('.lecteur-fermer');
  let dernierLien = null;

  function ouvrir(id, titre, lien) {
    dernierLien = lien;
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1';
    f.title = titre || 'YouTube';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    cadre.replaceChildren(f);
    fond.hidden = false;
    document.body.style.overflow = 'hidden';
    boutonFermer.focus();
  }
  function fermer() {
    cadre.replaceChildren(); // retire le lecteur : la vidéo s'arrête
    fond.hidden = true;
    document.body.style.overflow = '';
    if (dernierLien) dernierLien.focus();
  }

  liens.forEach((a) => {
    a.addEventListener('click', (ev) => {
      ev.preventDefault();
      ouvrir(a.dataset.video, a.textContent.trim(), a);
    });
  });
  boutonFermer.addEventListener('click', fermer);
  fond.addEventListener('click', (ev) => { if (ev.target === fond) fermer(); });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !fond.hidden) fermer(); });
})();
