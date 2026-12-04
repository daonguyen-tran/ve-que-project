import { useCallback } from 'react';
import type { AccommodationSuggestion, GeoPoint } from '@ve-que/domain';
import {
  photonAccommodationSearch,
  type OnlineAccommodationSearch,
} from '@/infrastructure/geocoding/photon-accommodation-search';
import { useOnlineSearch, type OnlineState } from '@/shared/lib/use-online-search';

/**
 * Suggestions d'hébergements pour le champ « Nom » (ADR 0012) : une seule source, en ligne.
 * Contrairement aux étapes, il n'y a ni liste intégrée ni « mes lieux » : hors ligne, on saisit
 * le nom à la main.
 *
 * `near` (position de l'étape) fait passer les hébergements proches en tête.
 * `online` est injectable (motif *Strategy*) : les tests passent une fausse recherche.
 */
export function useAccommodationSuggestions(
  query: string,
  {
    enabled = true,
    near = null,
    online = photonAccommodationSearch,
  }: { enabled?: boolean; near?: GeoPoint | null; online?: OnlineAccommodationSearch } = {},
): { results: AccommodationSuggestion[]; state: OnlineState } {
  // Dépendre des nombres et non de l'objet : une position identique recréée à chaque rendu
  // ne doit pas relancer la recherche.
  const lat = near?.lat;
  const lng = near?.lng;
  const search = useCallback(
    (text: string, signal: AbortSignal) =>
      online.search(text, lat !== undefined && lng !== undefined ? { lat, lng } : null, signal),
    [online, lat, lng],
  );
  return useOnlineSearch(query, search, { enabled });
}
