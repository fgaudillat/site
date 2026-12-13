// Affiche les prochains shows à partir de shows.json
// (généré chaque nuit depuis l'agenda « BOOKING COMEDY PUBLIC »).
// Les dates passées disparaissent toutes seules.
(function () {
  const liste = document.getElementById('liste-shows');
  if (!liste) return;
  const en = document.documentElement.lang === 'en';
  const racine = en ? '../' : './';
  const t = en
    ? { billets: 'Tickets', aucun: 'No upcoming dates right now. Follow me on Instagram to hear about the next ones.',
        aucunFR: 'No upcoming shows in French right now.', aucunEN: 'No upcoming shows in English right now.',
        aucunVille: 'No upcoming show matching these filters.' }
    : { billets: 'Billets', aucun: 'Pas de date annoncée pour le moment. Suis-moi sur Instagram pour les prochaines.',
        aucunFR: 'Pas de show en français annoncé pour le moment.', aucunEN: 'Pas de show en anglais annoncé pour le moment.',
        aucunVille: 'Aucun show ne correspond à ces filtres pour le moment.' };
  const filtre = document.querySelector('.filtre-shows');
  const filtreVille = document.querySelector('.filtre-ville');
  let langueChoisie = '';
  let villeChoisie = '';

  function heureLisible(hhmm) {
    if (!hhmm) return '';
    const [h, m] = hhmm.split(':').map(Number);
    if (en) {
      const h12 = ((h + 11) % 12) + 1;
      return h12 + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? ' AM' : ' PM');
    }
    return h + ' h' + (m ? ' ' + String(m).padStart(2, '0') : '');
  }

  function el(tag, classe, texte) {
    const n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texte) n.textContent = texte;
    return n;
  }

  fetch(racine + 'shows.json', { cache: 'no-cache' })
    .then((r) => r.json())
    .then((shows) => {
      const aujourdhui = new Date();
      aujourdhui.setHours(0, 0, 0, 0);
      const avenir = shows
        .map((s) => ({ ...s, d: new Date(s.date + 'T12:00:00') }))
        .filter((s) => s.d >= aujourdhui)
        .sort((a, b) => a.d - b.d || (a.heure || '').localeCompare(b.heure || ''));

      if (!avenir.length) {
        liste.innerHTML = '<p class="aucun-show">' + t.aucun + '</p>';
        return;
      }

      const fmt = new Intl.DateTimeFormat(en ? 'en-CA' : 'fr-CA', { day: 'numeric', month: 'short' });

      function afficher() {
        const visibles = avenir.filter((s) =>
          (!langueChoisie || s.langue === langueChoisie) &&
          (!villeChoisie || s.ville === villeChoisie));
        liste.innerHTML = '';
        if (!visibles.length) {
          liste.append(el('p', 'aucun-show', villeChoisie ? t.aucunVille : t['aucun' + langueChoisie]));
          return;
        }
        visibles.forEach((s) => {
          const ligne = el('div', 'show');

          const quand = el('div', 'show-quand');
          quand.append(el('span', 'show-date', fmt.format(s.d).replace('.', '')));
          if (s.heure) quand.append(el('span', 'show-heure', heureLisible(s.heure)));

          const lieu = el('div', 'show-lieu');
          lieu.append(el('span', 'show-salle', s.titre || s.salle));
          const sousTitre = [s.salle, s.ville].filter(Boolean).join(' · ');
          if (sousTitre) lieu.append(el('span', 'show-ville', sousTitre));

          ligne.append(quand, lieu);
          if (s.langue) ligne.append(el('span', 'pastille', s.langue));

          if (s.billets) {
            const a = el('a', 'show-billets', t.billets);
            a.href = s.billets;
            a.target = '_blank';
            a.rel = 'noopener';
            ligne.append(a);
          }
          liste.append(ligne);
        });
      }

      // Le filtre n'apparaît que s'il y a des shows dans les deux langues
      const langues = new Set(avenir.map((s) => s.langue).filter(Boolean));
      if (filtre && langues.size > 1) {
        filtre.hidden = false;
        filtre.querySelectorAll('button').forEach((b) => {
          b.addEventListener('click', () => {
            langueChoisie = b.dataset.langue;
            filtre.querySelectorAll('button').forEach((x) =>
              x.setAttribute('aria-pressed', String(x === b)));
            afficher();
          });
        });
      }
      // Menu des villes : n'apparaît que s'il y a au moins deux villes
      const comptes = {};
      avenir.forEach((s) => { if (s.ville) comptes[s.ville] = (comptes[s.ville] || 0) + 1; });
      const villes = Object.keys(comptes).sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' }));
      if (filtreVille && villes.length > 1) {
        villes.forEach((v) => {
          const o = el('option', '', v + ' (' + comptes[v] + ')');
          o.value = v;
          filtreVille.append(o);
        });
        filtreVille.hidden = false;
        filtreVille.addEventListener('change', () => {
          villeChoisie = filtreVille.value;
          afficher();
        });
      }
      afficher();
    })
    .catch(() => {
      liste.innerHTML = '<p class="aucun-show">' + t.aucun + '</p>';
    });
})();
