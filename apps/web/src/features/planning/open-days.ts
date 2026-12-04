import { isLocalDate, type LocalDate } from '@ve-que/domain';

/**
 * Jours dépliés du programme d'une étape, gardés dans l'adresse de la page (`?ouverts=…`).
 *
 * Pourquoi dans l'adresse et pas dans l'état du composant : en revenant sur la fiche (retour
 * depuis une journée, ADR 0014), on retrouve les mêmes jours ouverts, car chaque entrée de
 * l'historique garde son adresse.
 *
 * - Paramètre **absent** : on n'a encore rien touché, les jours ouverts par défaut s'appliquent
 *   (aujourd'hui, s'il fait partie de l'étape).
 * - Paramètre **présent**, même vide (`?ouverts=`) : c'est le choix de l'utilisateur, y compris
 *   « tout replié » ; les jours par défaut ne reviennent pas.
 */
export const OPEN_DAYS_PARAM = 'ouverts';

export function readOpenDays(
  params: URLSearchParams,
  defaults: readonly LocalDate[],
): ReadonlySet<LocalDate> {
  const raw = params.get(OPEN_DAYS_PARAM);
  if (raw === null) return new Set(defaults);
  // Une adresse peut avoir été tapée ou tronquée : on ignore ce qui n'est pas une date.
  return new Set(raw.split(',').filter(isLocalDate));
}

/** Nouveaux paramètres après avoir ouvert ou fermé `date` ; les autres paramètres sont gardés. */
export function toggleOpenDay(
  params: URLSearchParams,
  defaults: readonly LocalDate[],
  date: LocalDate,
): URLSearchParams {
  const open = new Set(readOpenDays(params, defaults));
  if (open.has(date)) open.delete(date);
  else open.add(date);
  const next = new URLSearchParams(params);
  // Dates triées : une même sélection donne toujours la même adresse.
  next.set(OPEN_DAYS_PARAM, [...open].sort().join(','));
  return next;
}
