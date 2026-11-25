# ADR 0011 — Le nom d'une étape est son nom vietnamien

- **Statut** : accepté
- **Date** : 25/11/2026

## Contexte

Une étape avait deux noms : un nom usuel (« Hoi An ») et un nom en vietnamien (« Hội An »),
saisi dans un champ à part et affiché sur sa fiche dans un cadre « À montrer sur place ».
Deux noms pour un même lieu alourdissaient le formulaire et la fiche, alors que le nom utile en
voyage est celui écrit sur place.

## Décision

- **Un seul nom, en vietnamien, avec ses accents.** Choisir une suggestion remplit le nom avec
  le nom vietnamien (`preferredLocalityName`), ou le nom usuel s'il n'y en a pas. Le champ
  « Nom en vietnamien » et le cadre « À montrer sur place » disparaissent.
- **Les suggestions s'affichent en vietnamien**, avec le nom usuel en second (« Huế ·
  Hué · Centre ») : on retrouve le lieu en tapant sans accents (« hue »), et on voit le nom
  que prendra l'étape.
- `place.vietnamese` reste dans le schéma commun des lieux (hébergements, idées, où il porte
  l'adresse en vietnamien) ; pour une étape, il est désormais vide.
- Le lien Google Maps d'une étape cherche son nom.

## Migration

Une étape qui avait un nom vietnamien le prend comme nom ; `place.vietnamese` est vidé
(`adoptVietnameseStopNames`). Une étape sans nom vietnamien garde son nom.

- Base locale : version 4 de Dexie, `upgrade` au premier lancement.
- Sauvegardes JSON : format 3 ; un fichier au format 2 est migré à l'import.

## Conséquences

- Le nom officiel d'une grande ville peut être long (« Thành phố Hồ Chí Minh ») : il reste
  modifiable dans la fiche de l'étape (« TP. Hồ Chí Minh », « Sài Gòn »).
- Les noms se lisent partout dans la même langue : frise, itinéraire, trajets, carte, jours.
