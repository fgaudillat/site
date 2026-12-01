// Affiche les prochains shows à partir de shows.json.
// Les dates passées disparaissent toutes seules.
(function () {
  const liste = document.getElementById('liste-shows');
  if (!liste) return;
  const en = document.documentElement.lang === 'en';
  const racine = en ? '../' : './';
  const t = en
    ? { billets: 'Tickets', aucun: 'No upcoming dates right now. Follow me on Instagram to hear about the next ones.' }
    : { billets: 'Billets', aucun: 'Pas de date annoncée pour le moment. Suis-moi sur Instagram pour les prochaines.' };

  fetch(racine + 'shows.json', { cache: 'no-cache' })
    .then((r) => r.json())
    .then((shows) => {
      const aujourdhui = new Date();
      aujourdhui.setHours(0, 0, 0, 0);
      const avenir = shows
        .map((s) => ({ ...s, d: new Date(s.date + 'T12:00:00') }))
        .filter((s) => s.d >= aujourdhui)
        .sort((a, b) => a.d - b.d);

      if (!avenir.length) {
        liste.innerHTML = '<p class="aucun-show">' + t.aucun + '</p>';
        return;
      }

      const fmt = new Intl.DateTimeFormat(en ? 'en-CA' : 'fr-CA', { day: 'numeric', month: 'short' });
      liste.innerHTML = '';
      avenir.forEach((s) => {
        const ligne = document.createElement('div');
        ligne.className = 'show';

        const date = document.createElement('div');
        date.className = 'show-date';
        date.textContent = fmt.format(s.d).replace('.', '');

        const lieu = document.createElement('div');
        lieu.className = 'show-lieu';
        const salle = document.createElement('span');
        salle.className = 'show-salle';
        salle.textContent = s.salle;
        const ville = document.createElement('span');
        ville.className = 'show-ville';
        ville.textContent = s.ville;
        lieu.append(salle, ville);

        const langue = document.createElement('span');
        langue.className = 'pastille';
        langue.textContent = s.langue;

        ligne.append(date, lieu, langue);

        if (s.billets) {
          const a = document.createElement('a');
          a.className = 'show-billets';
          a.href = s.billets;
          a.target = '_blank';
          a.rel = 'noopener';
          a.textContent = t.billets;
          ligne.append(a);
        }
        liste.append(ligne);
      });
    })
    .catch(() => {
      liste.innerHTML = '<p class="aucun-show">' + t.aucun + '</p>';
    });
})();
