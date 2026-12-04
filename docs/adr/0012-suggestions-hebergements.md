# ADR 0012 — Suggestions d'hébergements avec Photon

- **Statut** : accepté
- **Date** : 04/12/2026

## Contexte

Le nom d'un hébergement se saisissait à la main, puis son adresse à part. On voulait savoir
s'il existe une API publique et gratuite qui fournisse les noms d'hébergements (et de
restaurants) au Vietnam.

Options étudiées (décembre 2026) :

| Service             | Données                     | Coût, conditions                                            |
| ------------------- | --------------------------- | ----------------------------------------------------------- |
| Photon              | OpenStreetMap               | Gratuit, sans clé ; déjà utilisé pour les étapes (ADR 0009) |
| Overpass            | OpenStreetMap               | Gratuit, sans clé ; fait pour lister « autour d'un point »  |
| Geoapify            | OpenStreetMap enrichi       | 3 000 crédits/jour gratuits, clé visible dans la PWA        |
| Foursquare Places   | Base commerciale            | 10 000 appels gratuits, puis payant                         |
| Google Places (New) | La plus complète au Vietnam | Compte de facturation ; seul le `place_id` peut être gardé  |

Google Places est exclu : ses conditions interdisent de conserver le nom et l'adresse
dans IndexedDB, ce qui va contre le fonctionnement hors ligne (NF-1). Foursquare et
Geoapify sortent de la contrainte « gratuit, sans clé ».

## Décision

- **Photon, pour les hébergements seulement.** Les restaurants ne sont pas affichés dans la
  fiche d'étape.
- Filtre `osm_tag` sur `tourism=hotel | guest_house | hostel | motel | apartment`, limité au
  Vietnam ; `lang=default` pour recevoir les noms et l'adresse tels qu'écrits sur place.
- **Biais de position** sur l'étape quand elle en a une (`zoom=14`,
  `location_bias_scale=0.1`) : les hébergements de la ville passent avant les plus connus du
  pays.
- **Choisir une suggestion remplit le nom et l'adresse**, rien d'autre. La position et le
  prix restent saisis à la main. Une adresse déjà saisie n'est remplacée que si la
  suggestion en apporte une.
- L'adresse est assemblée dans l'ordre vietnamien (numéro et rue, quartier, arrondissement,
  ville), sans répéter un lieu écrit avec ou sans accents (`joinAddressParts`, domaine).

## Conception

- Port `OnlineAccommodationSearch` + adaptateur `photon-accommodation-search.ts`, comme pour
  les localités : changer de service ne touche que l'adaptateur.
- Deux briques extraites du champ des étapes pour ne pas dupliquer le code :
  - `useOnlineSearch` (`shared/lib`) : 3 lettres minimum, 300 ms d'attente après la dernière
    frappe, requête précédente annulée, état déduit (`idle`, `loading`, `done`, `offline`,
    `error`) ;
  - `ComboboxField` (`shared/ui/form`) : motif ARIA « combobox », clavier, groupes,
    annonces pour les lecteurs d'écran.
- `LocalityNameField` et `AccommodationNameField` ne font plus que fournir leurs suggestions
  et l'affichage d'une ligne.

## Conséquences

- Hors ligne, le champ se comporte comme avant : on tape le nom à la main.
- La couverture dépend d'OpenStreetMap : bonne pour les hôtels et homestays des villes
  touristiques (vérifié sur Hội An), plus faible pour les petites maisons d'hôtes de
  village.
- Depuis la réforme administrative de 2025, OpenStreetMap rattache des villes comme Hội An à
  Đà Nẵng : l'adresse se termine donc souvent par « Hội An, Đà Nẵng ».
