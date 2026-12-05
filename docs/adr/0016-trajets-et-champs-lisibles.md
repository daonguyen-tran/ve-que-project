# ADR 0016 — Trajets épurés et champs de formulaire lisibles

- **Statut** : accepté
- **Date** : 05/12/2026

## Contexte

Sur la fiche d'une étape, la carte « Trajets » n'indiquait pas qu'une ligne s'ouvre (pas de
chevron, contrairement aux hébergements), mélangeait sur une ligne coupée au hasard le moyen,
le jour et les heures, et affichait pour la première et la dernière étape une longue phrase
(« Premier jour du voyage : l'arrivée au Vietnam se gère avec les vols (phase 2) »).

Dans les formulaires, les contours des champs (`line`, 1,26:1 sur blanc) étaient presque
invisibles, les libellés avaient presque la couleur des valeurs, et l'option choisie d'un
sélecteur (blanc sur gris clair) se distinguait mal. Le formulaire de trajet demandait aussi
une référence de réservation et titrait ses heures « à ».

## Décision

### Carte « Trajets » de la fiche d'étape (`StopTransferRow`)

Même grammaire que les hébergements (ADR 0013) :

- titre : l'itinéraire, « TP. Hồ Chí Minh → Hội An ». Il dit à lui seul s'il s'agit du
  trajet d'arrivée ou de départ : plus d'intitulés « Pour arriver » / « Pour repartir » ;
- dessous : icône et nom du moyen de transport, jour, heures (chaque morceau reste entier à
  la coupure de ligne) ;
- en bas : statut à gauche, prix calé à droite ; chevron à droite de la ligne ;
- sans trajet : « + Ajouter le trajet depuis Hội An » ou « … vers Huế » ;
- **première et dernière étape** : la ligne qui n'a pas lieu d'être n'est pas affichée ; une
  étape seule n'a pas de carte « Trajets ». Rien à faire ici, donc rien à lire.

Entre deux étapes du planning, `TransferSlot` reste inchangé (plus compact).

### Formulaire de trajet

- **Référence de réservation retirée** de l'écran ; elle reste dans le modèle et le service
  garde sa valeur (`bookingRef` facultatif, `undefined` = inchangé), comme pour les
  hébergements.
- **Départ** et **Arrivée** : un intitulé chacun, avec la date et l'heure côte à côte. Les
  libellés complets (« Date de départ », « Heure de départ »…) restent lus par les lecteurs
  d'écran (`hideLabel`).
- Trois blocs séparés par l'espace : trajet (moyen, départ, arrivée), décision (statut,
  prix), notes.

### Champs de tous les formulaires (`field-chrome.ts`)

Trois sortes d'éléments à ne plus confondre :

| Élément   | Rendu                                                                                        |
| --------- | -------------------------------------------------------------------------------------------- |
| Libellé   | 14 px **semi-gras**, encre (`LABEL_CLASS`) ; la valeur est en 16 px normal                   |
| Champ     | case blanche, contour `field` (#928b86 : 3,35:1 sur blanc, seuil WCAG 1.4.11 de 3:1)         |
| Sélecteur | options sur une piste grise sans contour ; choisie : fond laque clair, texte et liseré laque |

La couleur `field` est aussi appliquée aux cases à cocher, aux dates d'un intervalle et aux
champs de recherche (idées, carte). Le liseré de l'option choisie garde la sélection visible
même sans les couleurs.

## Conséquences

- Tous les formulaires changent d'aspect d'un coup : étapes, hébergements, idées, activités,
  voyages, dépenses à venir.
- Les tests ciblent désormais « Date de départ » / « Date d'arrivée » (libellés accessibles)
  au lieu de « Départ le » / « Arrivée le ».
