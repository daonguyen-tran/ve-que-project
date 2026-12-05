# ADR 0017 — La carte vole d'un lieu à l'autre

- **Statut** : accepté
- **Date** : 05/12/2026

## Contexte

La carte sautait d'un endroit à l'autre dans trois cas : en changeant de zone (tout le
voyage ↔ une ville, `fitBounds` sans animation), en touchant un repère sur la carte (seul le
décalage automatique de la bulle bougeait la vue), et dans le sélecteur de position après une
recherche (`setView`). Là où elle volait déjà (lieu choisi dans la liste ou la recherche), le
vol durait 0,6 s quelle que soit la distance, trop vite pour être suivi d'un bout à l'autre du
pays, et la bulle, en s'ouvrant, décalait la carte en plein vol.

## Décision

- **Tout déplacement vers un lieu ou une zone est un vol** (`flyTo`, `flyToBounds` de
  Leaflet : la carte prend de l'altitude, glisse, puis redescend), via deux fonctions
  communes (`components/fly.ts`) :
  - choix d'une zone (pastilles) ;
  - lieu choisi dans la liste ou dans la recherche ;
  - **repère touché sur la carte** ;
  - adresse trouvée par la recherche, sur la carte et dans le sélecteur de position.
- **Durée selon la distance** (`flightDuration`, `flight.ts`) : 0,8 s + 0,3 s × log₁₀(1 +
  km), plafonnée à 1,8 s. Une rue voisine ≈ 0,9 s, Hội An → Đà Nẵng ≈ 1,2 s, Sài Gòn → Hà Nội
  ≈ 1,7 s. La distance est calculée à vol d'oiseau (haversine) entre le centre de la vue et
  la destination.
- **Zoom d'arrivée** (`focusZoom`) : une étape avec sa ville autour (12), un lieu précis de
  près (15), sans jamais dézoomer si l'on regarde déjà de plus près.
- **La bulle s'ouvre au départ** et suit le repère pendant le vol ; son décalage automatique
  (`autoPan`) est coupé, sinon il interromprait le vol.
- Au premier affichage, pas de vol : la carte est créée sur le bon cadrage.
- **Mouvement réduit** demandé par le système : la carte se place directement, sans vol.

## Conséquences

- On suit des yeux où l'on va, et la distance parcourue se ressent sans faire attendre.
- Un nouveau choix pendant un vol l'interrompt : c'est le dernier demandé qui l'emporte
  (comportement de Leaflet).
