/*
 * Migration « nom vietnamien » (ADR 0011).
 *
 * Une étape avait deux noms : `name` (« Hoi An ») et `place.vietnamese` (« Hội An »), affiché à
 * part pour le montrer sur place. Désormais, le nom de l'étape **est** le nom vietnamien : on
 * le recopie dans `name` quand il existe, et on vide `place.vietnamese`. Une étape sans nom
 * vietnamien garde son nom.
 *
 * Utilisé par la base locale (Dexie, version 4) et par l'import des sauvegardes au format 2.
 * Travaille sur des objets bruts (non validés), la validation Zod passe après.
 */

type RawStop = Record<string, unknown>;

export function adoptVietnameseStopNames<T extends RawStop>(stops: readonly T[]): T[] {
  return stops.map((stop) => {
    const place = (stop.place ?? null) as Record<string, unknown> | null;
    const vietnamese = typeof place?.vietnamese === 'string' ? place.vietnamese.trim() : '';
    if (!place || !vietnamese) return stop;
    return { ...stop, name: vietnamese, place: { ...place, vietnamese: '' } };
  });
}
