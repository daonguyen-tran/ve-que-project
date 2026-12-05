---
name: Về Quê
description: Préparer et vivre un voyage familial au Vietnam : l'argent lisible comme un billet, la journée lue à l'heure.
colors:
  laque: "#A8322D"
  laque-deep: "#86231F"
  laque-tint: "#FBEAE8"
  on-laque: "#FFFFFF"
  on-laque-muted: "#F8DEDB"
  curcuma: "#E0A526"
  curcuma-tint: "#FDF6E3"
  curcuma-ink: "#7A5A12"
  ground: "#F5F5F4"
  surface: "#FFFFFF"
  line: "#E7E5E4"
  line-soft: "#F0EEEC"
  ink: "#1C1917"
  ink-soft: "#44403C"
  muted: "#57534E"
  success: "#2F6B45"
  cat-food: "#2F6B45"
  cat-transport: "#2B57A0"
  cat-activities: "#B5487E"
  cat-shopping: "#9A6B12"
  cat-accommodation: "#1D6F74"
  cat-other: "#78716C"
  stop-indigo: "#23467F"
  stop-jade: "#4E9A62"
  stop-sarcelle: "#3A9893"
  stop-ocre: "#B8821F"
  stop-prune: "#7E2F57"
  stop-lotus: "#D0668E"
  stop-ciel: "#5A8CCC"
  stop-ardoise: "#5C6773"
typography:
  display-amount:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "40px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
  date-block:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  heading:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
  nav:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.2
rounded:
  focus: "6px"
  control: "12px"
  card: "16px"
  sheet: "20px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "20px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.laque}"
    textColor: "{colors.on-laque}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.laque-deep}"
  button-quiet:
    textColor: "{colors.laque}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "44px"
  fab-expense:
    backgroundColor: "{colors.laque}"
    textColor: "{colors.on-laque}"
    rounded: "{rounded.pill}"
    height: "52px"
    padding: "0 20px 0 16px"
  card-raised:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    padding: "18px"
  list-grouped:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
  item-now:
    backgroundColor: "{colors.curcuma-tint}"
    textColor: "{colors.curcuma-ink}"
  brand-header:
    backgroundColor: "{colors.laque}"
    textColor: "{colors.on-laque}"
    padding: "20px"
---

# Design System: Về Quê

## Overview

**Billets en đồng.** Về Quê est un outil de terrain : on l'ouvre d'une main, en plein soleil, au marché ou dans un Grab. Le monde visuel emprunte aux billets polymères vietnamiens trois choses seulement : la lecture immédiate d'une valeur faciale, un code couleur par coupure, et la fierté tranquille d'un objet du quotidien. Il ne fournit ni la mise en page ni les commandes, qui restent celles d'une appli mobile standard (barre d'onglets en bas, listes, boutons).

L'identité tient en une coque rouge laque (bandeau des écrans principaux, rail sur PC), un fond pierre neutre, des surfaces blanches et un seul geste signature : **le montant « valeur faciale »**, avec ses chiffres serrés, le symbole ₫ plus petit en laque et l'équivalent en euros en gris.

Ce que le système refuse : le tableau de bord de cartes identiques à accent unique, le fond crème et la typographie à empattements, les dégradés, le verre dépoli, les emojis en guise d'icônes.

## Colors

### Primary

- **Rouge laque** `laque` (#A8322D) : la coque. Bandeau des écrans principaux, rail latéral sur PC, bouton principal, bouton « + Dépense », onglet actif, liens. Contraste 6,6:1 avec le blanc.
- **Laque profonde** `laque-deep` (#86231F) : état pressé et survol, texte d'alerte sur fond clair.
- **Teinte laque** `laque-tint` (#FBEAE8) : fond de sélection, pastille d'icône des états vides.

### Secondary

- **Jaune curcuma** `curcuma` (#E0A526), avec `curcuma-tint` en fond et `curcuma-ink` pour le texte posé dessus : réservé au **maintenant** (l'activité en cours). Jamais décoratif.

### Neutral

- `ground` (#F5F5F4) pour le fond de l'appli, `surface` (#FFFFFF) pour les cartes et listes, `line` / `line-soft` pour les filets, `ink` / `ink-soft` / `muted` pour le texte (muted ≥ 7:1 sur blanc).

### Couleurs d'étape

Chaque étape a une couleur choisie par l'utilisateur parmi huit : indigo, jade, sarcelle, ocre, prune, lotus, ciel, ardoise (`stop-*`). Une nouvelle étape reçoit la première couleur libre. Chaque couleur a un aplat (≥ 3:1 sur blanc : frise, pastilles), une teinte claire (`stop-*-tint` : pavé de date des cartes, nuits prises dans le calendrier) et une encre lisible dessus (`stop-*-ink`, ≥ 6,8:1). Ni laque ni curcuma, réservés aux actions et au « maintenant ». La couleur n'est jamais seule : la légende de la frise nomme chaque étape, et le type (ville, village, île) garde son icône et son libellé, sur un badge neutre.

### Data (catégories de dépenses)

Teintes des billets : nourriture vert (100 000), transport bleu (20 000), activités rose (50 000), shopping et cadeaux ocre (10 000), hébergement sarcelle (500 000), autre gris. Elles diffèrent aussi en luminosité et sont toujours accompagnées d'un libellé.

### Named Rules

- **La règle du maintenant** : le curcuma ne marque qu'une chose, ce qui se passe en ce moment.
- **Jamais la couleur seule** : le rouge étant la couleur de marque, un dépassement de budget s'annonce par une icône et une phrase (« Budget du jour dépassé de 100 000 ₫ »), pas par du rouge.

## Typography

**Be Vietnam Pro**, auto-hébergée (hors ligne), avec le sous-ensemble vietnamien pour les diacritiques empilés (ệ, ộ, ữ). Une seule famille : le caractère vient des graisses et des tailles.

### Hierarchy

- `display-amount` 40 px / 700 : le montant en poche, seul élément de cette taille à l'écran.
- `title` 28 px / 700 : la date ou le titre d'écran.
- `date-block` 22 px / 700 : le numéro du jour dans le bloc calendrier des étapes.
- `heading` 18 px / 600 : titres de section.
- `body` 15 px / 400–500 : contenu des listes.
- `label` 13 px : métadonnées, légendes.
- `nav` 12 px : libellés de la barre d'onglets.

### Named Rules

- **Chiffres tabulaires** sur tout montant, heure ou compteur (`.tabular`).
- **Milliers lisibles** : en grand corps, l'espace fine insécable d'`Intl` est remplacée par une espace insécable normale ; « 1 240 000 » ne doit jamais se lire « 1240000 ».
- Forme courte `155k` / `1,2M` réservée aux espaces étroits ; le montant important s'affiche en entier.

## Layout

- **Mobile d'abord (390 px)** : bandeau laque, puis une carte qui le chevauche de 36 px, puis des sections empilées avec 20 px d'écart et 16 px de marge latérale. La barre d'onglets (68 px + zone gestuelle) et le bouton « + Dépense » sont fixes ; le contenu réserve 148 px en bas.
- **PC (≥ 1024 px)** : rail laque de 240 px à gauche ; contenu centré (max 768 px), en deux colonnes sur l'écran « Aujourd'hui ». La colonne de droite commence sous le bandeau.
- Marges de sécurité `env(safe-area-inset-*)` pour l'appli installée.

## Elevation & Depth

Une seule élévation, réservée à ce qui flotte réellement : la carte qui chevauche le bandeau et le bouton flottant. Le reste est à plat, séparé par des filets.

### Shadow Vocabulary

- `raised` : `0 1px 2px rgb(28 25 23 / 0.06), 0 8px 24px rgb(28 25 23 / 0.08)` pour la carte « Espèces en poche » et le bandeau de mise à jour.
- `fab` : `0 2px 4px rgb(134 35 31 / 0.25), 0 10px 24px rgb(134 35 31 / 0.25)` pour le bouton « + Dépense », teintée de laque.

## Shapes

Rayons doux mais fermes : 6 px pour l'anneau de focus, 12 px pour les commandes et champs, 16 px pour les cartes et listes groupées, 20 px pour les panneaux modaux (`Sheet`, arrondis en haut seulement sur mobile), pilule pour les étiquettes et le bouton flottant. Pas de bordure d'un seul côté : un élément mis en avant prend un fond teinté et un contour complet.

## Components

### Buttons

Principal laque plein, discret (texte laque) ; hauteur minimale 44 px ; compression à 97 % au toucher, transition de 150 ms en ease-out exponentielle. Le survol n'existe qu'avec une souris.

### Navigation

Barre d'onglets à cinq entrées (Aujourd'hui, Planning, Idées, Dépenses, Plus), icônes au trait 1,9, onglet actif en laque et en gras. Sur PC, le même menu devient un rail laque, l'entrée active est une pilule blanche à texte laque profonde.

### Inputs / Fields

Champs de 48 px de haut, texte à 16 px (pas de zoom à la saisie sur mobile), libellé au-dessus, aide ou erreur en dessous. Le **libellé** est en 14 px semi-gras encre, plus petit et plus appuyé que la valeur (16 px normal). Le **champ** est une case blanche au contour `field` (#928b86, 3,35:1 sur blanc : le contour d'un champ doit atteindre 3:1). Un **sélecteur** (options visibles d'un coup : statut, type, moyen de transport, devise) pose ses options sur une piste grise sans contour ; l'option choisie prend fond laque clair, texte laque profonde et liseré laque. Des champs liés (date et heure d'un départ) partagent un seul intitulé visible, leurs libellés complets restant lus par les lecteurs d'écran. Erreur : contour laque profonde, icône et phrase qui dit quoi corriger ; jamais la couleur seule. Dates : champ natif (calendrier du système sur Android).

### Champ montant (AmountField)

Saisie « à la vietnamienne » (`50k`, `1,2M`, `350 000`) avec bascule ₫ / € à droite, et l'aperçu du montant complet juste en dessous (« = 2 400 000 ₫ »), mis à jour à chaque frappe. Clavier texte sur mobile (il faut pouvoir taper `k`). C'est le composant de saisie de toutes les dépenses à venir.

### Statut de réservation (BookingBadge)

« Réservé » : fond jade clair, coche, texte jade foncé. « Envisagé » : contour neutre. « Annulé » : contour neutre, texte barré. Le mot porte toujours l'information.

### Panneau modal (Sheet)

`<dialog>` natif : feuille qui monte du bas sur mobile, fenêtre centrée sur PC, fond assombri, en-tête titre + fermer, actions principales dans le pied. Les actions destructrices passent par `ConfirmSheet`, dont le bouton nomme l'action.

### Cards / Containers

Listes groupées blanches à filets internes (`list-grouped`) pour les programmes et les menus ; une seule carte surélevée par écran.

### Bouton « + Dépense »

Pilule laque de 52 px, fixée au-dessus de la barre d'onglets côté pouce droit, présente sur tous les écrans sauf la saisie elle-même.

### Montant « valeur faciale » (signature)

`Amount` : chiffres `display-amount`, symbole de devise plus petit en laque, libellé accessible complet (« 1 240 000 ₫ »). Accompagné de la **barre du jour** : segments aux couleurs des billets, proportionnels au budget du jour, la partie grise étant ce qui reste.

### Frise des nuits (signature du planning)

Une case par nuit du voyage, colorée selon le type d'étape ; une marge plus large marque le passage d'une étape à l'autre ; les nuits sans étape sont des cases vides à contour pointillé. Même grammaire que la barre du jour : des segments lus d'un coup d'œil.

### Ligne d'étape

Bloc calendrier à gauche (jour abrégé, numéro en `date-block`, mois), nom (en vietnamien, avec ses accents) sur deux lignes au plus, puis étiquette de type et « 4 nuits · jusqu'au 14 juil. ». Les nuits sans étape apparaissent entre les lignes dans un cadre pointillé avec « Ajouter une étape ici ».

### Emplacement de trajet

Entre deux étapes de la liste : pastille ronde avec l'icône du moyen de transport, « Avion · 4 juil. · 10:30 → 11:50 », lune et « arrivée le 8 juil. » pour un trajet de nuit, puis le statut. Sans trajet : un lien discret « + Ajouter le trajet vers Hoi An ».

### Fiche d'une étape (rubriques)

Une grammaire en trois niveaux, la même pour chaque rubrique (`shared/ui/SectionCard`) :

- **Rubrique** (`Section`) : icône au trait + titre 18 px gras, posés sur le fond, avec un repère court à droite (« 5 jours ») ; 32 px au-dessus, 12 px en dessous.
- **Contenu** (`Card`) : surface blanche à filets internes. Jamais de carte dans une carte : ce qu'elle contient, ce sont des lignes.
- **Action** (`AddRow`) : pied de carte pleine largeur, « + verbe » en laque semi-gras. Toute action d'ajout a cette forme ; le contenu reste en encre.

Le titre de la fiche est le nom vietnamien de l'étape : c'est lui qu'on montre sur place, il n'y a pas de second nom. La couleur de l'étape sert de repère sur le pavé de date de chaque jour du programme. Sur PC, logistique et notes à gauche (340 px), programme à droite.

### Hébergements d'une étape

Une ligne par hébergement, dans l'ordre qui compte : le **réservé** en tête, les options envisagées ensuite, les annulés en dernier. Le nom en 16 px semi-gras, l'adresse en vietnamien juste dessous en 14 px encre douce, jamais coupée (on la montre au chauffeur), puis une ligne avec le statut (`BookingBadge`) à gauche et le prix (`Amount`) calé à droite : les prix des options s'alignent et se comparent d'un coup d'œil. Un hébergement annulé ne garde que son nom en gris et son statut barré. Le formulaire suit le même ordre : nom (avec suggestions), adresse, statut, prix ; rien d'autre.

### Trajets d'une étape

Même grammaire que les hébergements : en titre l'itinéraire (« TP. Hồ Chí Minh → Hội An », qui dit à lui seul si c'est l'arrivée ou le départ), dessous l'icône et le nom du moyen de transport, le jour et les heures, puis le statut à gauche et le prix calé à droite, chevron à droite de la ligne. Sans trajet : « + Ajouter le trajet depuis… / vers… ». La première étape n'a pas de ligne d'arrivée, la dernière pas de ligne de départ.

### Programme d'un jour

Dans la fiche d'une étape, chaque journée est **repliée** : une ligne qui est un bouton (pavé de date `DateBlock` à la couleur de l'étape, date en toutes lettres, « Jour 4 sur 21 », pastille « Arrivée » / « Départ » à contour neutre, ce qui est prévu en un mot comme dans la vue « Jour par jour », chevron qui pivote). Aujourd'hui est déplié d'office et marqué « Aujourd'hui » en curcuma. Dépliée, la carte ajoute le contenu, puis un pied : « + Ajouter une activité » à gauche, « Journée › » en gris à droite (le programme du jour). Les jours ouverts sont gardés dans l'adresse de la page. Le contenu a la même allure partout (`DayContent`) : le trajet du jour sur fond pierre, puis la liste des éléments dans l'ordre chronologique, **sans intercalaires matin / après-midi / soir** : d'abord les éléments avec une heure, puis ceux sans heure dans l'ordre d'ajout. Les **éléments** sont des lignes en encre 15 px, avec à gauche une colonne de repère calée contre le titre : l'heure en chiffres tabulaires (« 19 h 30 ») ou une pastille à la couleur de l'étape ; la colonne ne s'élargit que si un élément du jour a une heure. C'est elle qui donne le rythme de la journée, comme un agenda. « Prévu » est l'état normal et n'a pas de pastille ; « Réservé » est en jade avec une coche, « À confirmer » et « Annulé » en contour neutre (titre barré pour l'annulé). Le **temps libre** est une ligne « en creux » (bord pointillé) ; les moments **en famille** prennent le jade clair des villages. Toucher un élément ouvre sa fiche (modifier, changer de jour ou d'heure).

### Banque d'idées

Filtres en **pastilles** à choix unique (villes avec leur nombre d'idées, statut de planification) qui défilent horizontalement, puis deux listes déroulantes compactes (catégorie, tri). Pastille active : encre pleine, texte clair. Carte d'idée : tuile d'icône de catégorie (laque claire), titre, pastille « Incontournable » en laque pleine (le seul plein rouge de la carte), ligne de méta (catégorie · durée · prix par personne). L'action principale « Planifier » est un bouton secondaire à part ; une idée planifiée la remplace par un lien vert « Prévu J5 · 19 h 30 » (ou « Prévu J5 » sans heure) vers le jour. Un lieu fermé au moment choisi est signalé dans un encadré laque claire, sans bloquer. Les jours d'ouverture sont sept cases L M M J V S D sur toute la largeur.

### Carte (vue « Carte » du planning)

Fond OpenStreetMap, sans retouche de couleur. Une zone à la fois, choisie dans des pastilles : tout le voyage (étapes numérotées dans leur couleur, reliées par les trajets : vol en pointillés fins, trajet terrestre plein, trajet non saisi en tirets pâles) ou une ville. Repères ronds de 28 px cerclés de blanc : laque pleine pour un incontournable à planifier, contour laque pour une idée « si le temps », vert pour ce qui est planifié, encre (coins de 6 px) pour un hébergement ; l'icône de la catégorie est dans le repère. La légende ne montre que les repères présents. Sous la carte, la même liste de lieux, avec « Voir la fiche » et « Google Maps » ; hors ligne, la carte disparaît au profit de cette liste et d'un encadré qui l'explique. Le repère du sélecteur de position est une goutte laque. Au-dessus de la carte, une barre de recherche (lieux du voyage d'abord, sans tenir compte des accents ; « Chercher l'adresse » en dernière ligne) ; un bouton carré en haut à droite de la carte, assorti au zoom de Leaflet, passe en plein écran : la carte occupe tout l'écran, avec la recherche et les zones en haut, la légende en bas, et le bouton « Quitter » à droite de la recherche. Choisir une zone, un lieu (liste, recherche) ou toucher un repère fait **voler** la carte jusqu'à lui (elle dézoome, glisse, rezoome) en 0,8 à 1,8 s selon la distance ; la bulle s'ouvre au départ et suit le repère. Mouvement réduit : la carte se place directement.

### Charge d'un jour (vue jour par jour)

Un mot à droite de chaque jour, en 13 px : « 3 prévus » en encre douce, « Temps libre » si la journée n'a que du temps libre, « À prévoir » en gris si rien n'est prévu (pour repérer d'un coup d'œil ce qui reste à préparer).

### Écran de réglage en sections (Sauvegarde et transfert)

Titre de section sur le fond, puis une carte blanche qui regroupe l'action (`DataSection`). Un seul bouton principal par carte ; l'action destructive (« Effacer et remplacer ») prend la variante danger et passe par une confirmation qui nomme ce qui sera perdu. Les statuts (« Nouveau », « Déjà à jour », « À faire ») sont des pastilles arrondies : laque claire quand il y a quelque chose à faire, gris quand il n'y a rien. Les messages de résultat sont en texte coloré sous les boutons (succès en vert, erreur en laque profonde), jamais en toast qui disparaît.

### Activité en cours (écran Aujourd'hui)

Programme du jour en lignes : l'heure en tête (64 px, chiffres tabulaires), titre, détail. L'activité en cours est sur fond `curcuma-tint`, heure et détail en `curcuma-ink`, pastille « En cours » à contour curcuma.

## Do's and Don'ts

- **Do** afficher chaque montant avec sa devise et ses séparateurs de milliers.
- **Do** garder une seule élévation par écran.
- **Do** écrire des états vides qui disent quoi faire ensuite.
- **Don't** utiliser le curcuma pour décorer.
- **Don't** signaler un problème par la seule couleur rouge.
- **Don't** ajouter de surtitre au-dessus d'un titre, de dégradé, de verre dépoli ou d'emoji.
- **Don't** imiter un billet (guillochis, filigrane) : le monde prête sa lecture et ses couleurs, pas son décor.
