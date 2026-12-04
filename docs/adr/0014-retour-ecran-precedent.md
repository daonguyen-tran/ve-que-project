# ADR 0014 — La flèche de retour ramène à l'écran précédent

- **Statut** : accepté
- **Date** : 04/12/2026

## Contexte

La flèche de retour des écrans secondaires (`PageHeader`) menait à une adresse fixe : la
fiche d'une étape renvoyait toujours au planning, une journée à la vue « Jours », même
quand on venait d'ailleurs (une journée, la banque d'idées, la carte). Le bouton retour
d'Android, lui, revenait bien à l'écran précédent : les deux retours ne disaient pas la même
chose.

## Décision

- **La flèche revient à l'écran précédent**, comme le bouton retour d'Android, avec sa vue,
  ses filtres et son défilement (`useGoBack`, `shared/lib/use-go-back.ts`).
- **Sans écran précédent dans l'appli** (lien direct, appli rouverte sur cet écran), elle
  mène à l'**écran parent**, donné par `backFallback`, en remplaçant l'entrée de
  l'historique.
- **Comment savoir s'il y a un écran précédent** : React Router numérote les entrées dans
  `history.state.idx` (0 pour la première, +1 à chaque navigation, inchangé en `replace`).
  `location.key !== 'default'` ne suffit pas : un `replace` sur la première entrée change la
  clé sans créer d'écran précédent, et `navigate(-1)` ferait quitter l'appli.
- La flèche reste un vrai lien vers l'écran parent : Ctrl + clic ou clic du milieu ouvrent
  l'écran parent dans un nouvel onglet.

Ce qui va avec :

- **Jour précédent / jour suivant** remplacent l'écran au lieu d'en empiler un : le retour
  ramène à ce qui avait ouvert la journée, pas aux jours parcourus un par un.
- **Après la suppression** d'une étape ou d'un voyage, on revient à l'écran d'où l'on venait.
- **Après la création** d'un voyage, le planning remplace le formulaire : un retour ne
  rouvre pas un formulaire vide.
- La saisie rapide d'une dépense utilise la même flèche, à gauche comme partout.

## Conséquences

- Le retour se comporte de la même façon à l'écran et avec le geste d'Android.
- Les tests de la flèche utilisent le vrai historique du navigateur (`createBrowserRouter`
  dans jsdom) : un routeur en mémoire ne renseigne pas `history.state.idx`.
