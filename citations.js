// Encart « Ce qu'on en dit / What they say » : fait défiler les citations de citations.json.
// Sur la version anglaise, on prend texte_en / role_en s'ils existent, sinon le texte d'origine.
(function () {
  const section = document.getElementById('citations');
  if (!section) return;
  const en = document.documentElement.lang === 'en';
  const racine = en ? '../' : './';
  const t = en
    ? { prec: 'Previous quote', suiv: 'Next quote', aller: 'Go to quote ' }
    : { prec: 'Citation précédente', suiv: 'Citation suivante', aller: 'Aller à la citation ' };
  const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DUREE = 7000;

  function el(tag, classe, texte) {
    const n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texte) n.textContent = texte;
    return n;
  }

  fetch(racine + 'citations.json', { cache: 'no-cache' })
    .then((r) => r.json())
    .then((citations) => {
      citations = citations.filter((c) => c.texte && c.auteur);
      if (!citations.length) return; // rien à montrer : l'encart reste caché
      section.hidden = false;

      const piste = section.querySelector('.citations-piste');
      const points = section.querySelector('.citations-points');
      const cartes = citations.map((c, i) => {
        const fig = el('figure', 'citation');
        fig.setAttribute('aria-roledescription', en ? 'quote' : 'citation');
        fig.setAttribute('aria-label', (i + 1) + ' / ' + citations.length);
        const texte = (en && c.texte_en) || c.texte;
        const role = (en && c.role_en) || c.role;
        const bq = el('blockquote', '', en ? '“' + texte + '”' : '« ' + texte + ' »');
        const cap = el('figcaption');
        const nom = c.lien ? el('a', 'citation-auteur', c.auteur) : el('span', 'citation-auteur', c.auteur);
        if (c.lien) { nom.href = c.lien; nom.target = '_blank'; nom.rel = 'noopener'; }
        cap.append(nom);
        if (role) cap.append(el('span', 'citation-role', role));
        fig.append(bq, cap);
        piste.append(fig);
        return fig;
      });

      const boutonsPoints = citations.map((_, i) => {
        const b = el('button', 'citation-point');
        b.type = 'button';
        b.setAttribute('aria-label', t.aller + (i + 1));
        b.addEventListener('click', () => { aller(i); redemarrer(); });
        points.append(b);
        return b;
      });

      let actuelle = 0;
      let minuterie = null;
      function aller(i) {
        actuelle = (i + citations.length) % citations.length;
        cartes.forEach((c, j) => {
          c.classList.toggle('active', j === actuelle);
          c.setAttribute('aria-hidden', String(j !== actuelle));
        });
        boutonsPoints.forEach((b, j) => b.setAttribute('aria-current', String(j === actuelle)));
      }
      function demarrer() {
        if (reduit || citations.length < 2 || minuterie) return;
        minuterie = setInterval(() => aller(actuelle + 1), DUREE);
      }
      function arreter() { clearInterval(minuterie); minuterie = null; }
      function redemarrer() { arreter(); demarrer(); }

      const prec = section.querySelector('.citations-prec');
      const suiv = section.querySelector('.citations-suiv');
      prec.setAttribute('aria-label', t.prec);
      suiv.setAttribute('aria-label', t.suiv);
      prec.addEventListener('click', () => { aller(actuelle - 1); redemarrer(); });
      suiv.addEventListener('click', () => { aller(actuelle + 1); redemarrer(); });
      if (citations.length < 2) section.querySelector('.citations-nav').hidden = true;

      // pause quand on survole ou qu'on lit au clavier
      section.addEventListener('mouseenter', arreter);
      section.addEventListener('mouseleave', demarrer);
      section.addEventListener('focusin', arreter);
      section.addEventListener('focusout', demarrer);

      aller(0);
      demarrer();
    })
    .catch(() => {});
})();
