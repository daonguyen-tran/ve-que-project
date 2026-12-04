import { searchKey } from '../shared/search-key';

/**
 * Type d'hébergement d'une suggestion, déduit de la valeur OpenStreetMap `tourism=*`.
 * Sert seulement à l'affichage (« Hôtel », « Maison d'hôtes »…), jamais enregistré.
 */
export type AccommodationSuggestionKind =
  'hotel' | 'guest_house' | 'hostel' | 'motel' | 'apartment';

/**
 * Hébergement proposé pendant la saisie du nom (ADR 0012). Choisir une suggestion ne remplit
 * que le **nom** et l'**adresse** : la position et le prix restent saisis à la main.
 */
export interface AccommodationSuggestion {
  /** Identifiant stable dans la liste des suggestions (sert aussi aux attributs ARIA). */
  key: string;
  name: string;
  /** Adresse telle qu'écrite sur place (en vietnamien), ou chaîne vide si inconnue. */
  address: string;
  kind: AccommodationSuggestionKind;
}

/**
 * Assemble une adresse à partir de ses morceaux, du plus précis au plus large
 * (« 20 Nguyễn Phúc Tần », « An Hội », « Hội An », « Đà Nẵng »).
 *
 * Les morceaux vides sont ignorés, et un morceau déjà présent n'est pas répété : les données
 * OpenStreetMap donnent parfois le même lieu à deux niveaux, avec ou sans accents
 * (« Hội An », puis « Hoi An »). La comparaison se fait donc sur la clé sans accents.
 */
export function joinAddressParts(parts: ReadonlyArray<string | null | undefined>): string {
  const seen = new Set<string>();
  const kept: string[] = [];
  for (const part of parts) {
    const text = part?.trim();
    if (!text) continue;
    const key = searchKey(text);
    if (seen.has(key)) continue;
    seen.add(key);
    kept.push(text);
  }
  return kept.join(', ');
}
