# ADR 0015 — Programme d'une étape : jours repliés

- **Statut** : accepté
- **Date** : 04/12/2026

## Contexte

La fiche d'une étape montrait chaque jour du programme en entier : en-tête, activités, puis
« + Ajouter une activité ». Pour une étape de cinq jours, la fiche devenait longue, et on ne
voyait plus d'un coup d'œil ce qui restait à préparer.

## Décision

- **Chaque jour est replié** : une seule ligne, avec le pavé de date, la date, « Jour 4 sur
  21 », la pastille « Arrivée » / « Départ » et ce qui est prévu en un mot (« 3 prévus »,
  « Temps libre », « À prévoir »), le même mot que dans la vue « Jour par jour » (`DayLoad`).
- **Toucher la ligne déplie le jour** : activités, puis un pied avec « + Ajouter une
  activité » et « Journée › » (le programme du jour dans « Jour par jour », que l'en-tête ouvrait
  jusqu'ici). La ligne est un bouton `aria-expanded` ; replié, le contenu n'est pas rendu.
- **Aujourd'hui est déplié d'office**, à l'heure du voyage (`tripToday`), et marqué
  « Aujourd'hui » en curcuma, la couleur réservée au « maintenant ».
- **Les jours ouverts sont gardés dans l'adresse** (`?ouverts=2027-07-05,2027-07-06`), en
  `replace` : on les retrouve en revenant sur la fiche (ADR 0014), et ouvrir un jour n'ajoute
  pas d'écran à l'historique. Sans paramètre, seuls les jours par défaut sont ouverts ; avec
  le paramètre, même vide, c'est le choix de l'utilisateur qui compte (`open-days.ts`).
- **Le jour s'ouvre et se referme en douceur** (`useCollapse`, classe `.collapse-panel`) :
  la hauteur s'anime de 0 à la hauteur réelle avec `grid-template-rows` (0fr → 1fr), le
  contenu apparaît en fondu en glissant de 6 px. Ouverture 300 ms, fermeture 220 ms (on
  regarde ce qui arrive, pas ce qui part), courbe `--ease-out-expo`. Pendant la fermeture, le
  contenu reste affiché mais inerte, puis il est retiré. Le chevron pivote en même temps.
  Mouvement réduit demandé par le système : aucune animation.

## Conséquences

- La fiche se lit comme une liste de jours, et ce qui reste « À prévoir » ressort.
- Ajouter une activité demande un geste de plus (déplier le jour), sauf aujourd'hui.
