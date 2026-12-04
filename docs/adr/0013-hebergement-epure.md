# ADR 0013 — Hébergement épuré : nom, adresse, statut, prix

- **Statut** : accepté
- **Date** : 04/12/2026

## Contexte

Le formulaire d'un hébergement comptait huit champs : nom, statut, prix, référence de
réservation, lien, adresse, adresse en vietnamien et position. Sur la fiche d'étape, chaque
hébergement empilait nom, statut, prix, deux adresses, référence et lien « Ouvrir le lien ».
Le statut changeait de place selon la longueur du nom, tous les prix avaient le même poids
(même celui d'un hébergement annulé) et le réservé ne se distinguait pas des options.

## Décision

**Formulaire** : quatre champs, dans l'ordre où on les remplit.

1. **Nom**, avec les suggestions en ligne (ADR 0012) ;
2. **Adresse**, juste après : une seule, en vietnamien, telle qu'écrite sur place (c'est
   elle qu'on montre au chauffeur) ; une suggestion la remplit sous les yeux ;
3. **Statut** (envisagé, réservé, annulé) ;
4. **Prix total du séjour**.

Retirés de l'écran : la **position** (on y reviendra avec la carte), l'**adresse en
vietnamien** séparée, la **référence de réservation** et le **lien**.

**Carte « Hébergement » de la fiche d'étape** :

- ordre : le **réservé** en tête, puis les options envisagées, puis les annulés
  (`sortAccommodations`) ;
- une ligne : le nom, l'adresse juste dessous (rien n'est coupé : elle doit rester lisible
  en entier), puis le statut à gauche et le prix calé à droite, pour comparer les options
  d'un coup d'œil ;
- un hébergement **annulé** est en retrait : nom en gris, statut barré, sans adresse ni prix.

## Données

Rien n'est supprimé du modèle : `bookingRef`, `url` et `place.location` restent dans le
schéma et dans les sauvegardes. Le formulaire ne les envoie plus ; le service garde alors
leur valeur enregistrée (`undefined` = inchangé).

L'adresse unique est `place.address`. Pour les hébergements saisis avant cette décision,
`accommodationAddress` préfère l'ancienne adresse vietnamienne (`place.vietnamese`) ; au
premier enregistrement, elle devient `place.address` et `place.vietnamese` est vidé. Cette
conversion au fil de l'eau évite une migration de la base : il n'existait encore que
quelques hébergements de test. Si un hébergement avait deux adresses, l'adresse latine est
remplacée par la vietnamienne à ce moment-là.

## Conséquences

- Saisir un hébergement se fait en quatre champs, dont deux remplis par une suggestion.
- Sans position, un nouvel hébergement n'apparaît pas sur la carte ; ceux qui en avaient une
  la gardent.
- Réintroduire la référence ou le lien ne demandera qu'un champ de formulaire : les données
  sont restées en place.
