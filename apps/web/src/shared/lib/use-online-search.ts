import { useEffect, useState } from 'react';
import { searchKey } from '@ve-que/domain';
import { useOnlineStatus } from './use-online-status';

/** Lettres minimum avant d'interroger un service en ligne. */
const DEFAULT_MIN_LENGTH = 3;
/** Attente après la dernière frappe avant d'interroger un service en ligne. */
const DEFAULT_DEBOUNCE_MS = 300;
/** Liste vide partagée : même identité d'un rendu à l'autre (évite de relancer les `useMemo`). */
const NO_RESULTS: never[] = [];

/**
 * Où en est la recherche en ligne :
 * - `idle` : rien à chercher (champ fermé, ou moins de 3 lettres) ;
 * - `loading` : une réponse est attendue pour le texte actuel ;
 * - `done` / `error` : la réponse (ou l'échec) pour le texte actuel ;
 * - `offline` : pas de réseau, on ne cherche pas.
 */
export type OnlineState = 'idle' | 'loading' | 'done' | 'offline' | 'error';

/** Une recherche en ligne annulable. Elle doit garder la même identité d'un rendu à l'autre. */
export type OnlineSearchFn<T> = (query: string, signal: AbortSignal) => Promise<T[]>;

interface Answer<T> {
  query: string;
  search: OnlineSearchFn<T>;
  state: 'done' | 'error';
  results: T[];
}

/**
 * Recherche en ligne au fil de la frappe, polie envers les serveurs publics gratuits :
 *
 * - seulement avec du réseau, et à partir de 3 lettres (sans compter les accents) ;
 * - 300 ms après la dernière frappe (anti-rebond) : taper « homestay » envoie une requête, pas 8 ;
 * - la requête précédente est annulée (`AbortController`) quand on continue de taper.
 *
 * L'état n'est pas stocké mais **déduit** : une réponse n'est valable que pour le texte et la
 * recherche qui l'ont produite. Tant qu'elle n'est pas arrivée pour le texte actuel, on
 * « cherche » ; une réponse tardive à un ancien texte est donc ignorée d'elle-même.
 *
 * `search` est injectée (motif *Strategy*) : les tests passent une fausse recherche, et
 * l'appelant la mémorise (`useCallback`) pour qu'elle ne relance pas l'effet à chaque rendu.
 */
export function useOnlineSearch<T>(
  query: string,
  search: OnlineSearchFn<T>,
  {
    enabled = true,
    minLength = DEFAULT_MIN_LENGTH,
    debounceMs = DEFAULT_DEBOUNCE_MS,
  }: { enabled?: boolean; minLength?: number; debounceMs?: number } = {},
): { results: T[]; state: OnlineState } {
  const isOnline = useOnlineStatus();
  const trimmed = query.trim();
  const wanted = enabled && searchKey(trimmed).length >= minLength;
  const [answer, setAnswer] = useState<Answer<T> | null>(null);

  useEffect(() => {
    if (!wanted || !isOnline) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      search(trimmed, controller.signal).then(
        (results) => setAnswer({ query: trimmed, search, state: 'done', results }),
        () => {
          if (!controller.signal.aborted)
            setAnswer({ query: trimmed, search, state: 'error', results: [] });
        },
      );
    }, debounceMs);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed, wanted, isOnline, search, debounceMs]);

  if (!wanted) return { results: NO_RESULTS, state: 'idle' };
  if (!isOnline) return { results: NO_RESULTS, state: 'offline' };
  const current = answer?.query === trimmed && answer.search === search ? answer : null;
  return current
    ? { results: current.results, state: current.state }
    : { results: NO_RESULTS, state: 'loading' };
}
