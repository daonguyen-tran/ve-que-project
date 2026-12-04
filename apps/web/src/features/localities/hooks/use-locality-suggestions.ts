import { useCallback, useMemo } from 'react';
import { mergeSuggestions, type LocalitySuggestion } from '@ve-que/domain';
import {
  photonLocalitySearch,
  type OnlineLocalitySearch,
} from '@/infrastructure/geocoding/photon-locality-search';
import { useOnlineSearch, type OnlineState } from '@/shared/lib/use-online-search';
import { suggestBuiltinLocalities } from '../sources/builtin-localities';
import { suggestSavedLocalities } from '../sources/saved-localities';
import { useSavedLocalities } from './use-localities';

export type { OnlineState };

export interface LocalitySuggestions {
  saved: LocalitySuggestion[];
  builtin: LocalitySuggestion[];
  online: LocalitySuggestion[];
  onlineState: OnlineState;
}

/**
 * Suggestions de localités pour le champ « Nom » d'une étape, depuis les trois sources :
 *
 * 1. « mes lieux » et la liste intégrée : immédiates et hors ligne (calculées à chaque frappe) ;
 * 2. le service en ligne, via `useOnlineSearch` (réseau, 3 lettres, anti-rebond, annulation).
 *
 * Une même ville proposée par plusieurs sources n'apparaît qu'une fois, dans la première
 * (`mergeSuggestions`) : mes lieux, puis la liste intégrée, puis le service en ligne.
 *
 * `online` est injectable (motif *Strategy*) : les tests passent une fausse recherche.
 */
export function useLocalitySuggestions(
  query: string,
  {
    enabled = true,
    online = photonLocalitySearch,
  }: { enabled?: boolean; online?: OnlineLocalitySearch } = {},
): LocalitySuggestions {
  const saved = useSavedLocalities();
  const trimmed = query.trim();
  const search = useCallback(
    (text: string, signal: AbortSignal) => online.search(text, signal),
    [online],
  );
  const remote = useOnlineSearch(trimmed, search, { enabled });

  return useMemo(() => {
    const [savedGroup, builtinGroup, onlineGroup] = mergeSuggestions(
      suggestSavedLocalities(trimmed, saved ?? []),
      suggestBuiltinLocalities(trimmed),
      remote.results,
    );
    return {
      saved: savedGroup ?? [],
      builtin: builtinGroup ?? [],
      online: onlineGroup ?? [],
      onlineState: remote.state,
    };
  }, [trimmed, saved, remote.results, remote.state]);
}
