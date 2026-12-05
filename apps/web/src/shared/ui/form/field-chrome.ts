import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

/*
 * Briques communes à tous les champs : options d'habillage, style du contrôle et liens ARIA.
 * Séparées des composants pour que les champs maison (calendrier…) les réutilisent.
 */

export interface FieldChrome {
  label: string;
  hint?: string;
  error?: string;
  /**
   * Identifiant d'un message d'erreur affiché **ailleurs** (ex. sous deux dates côte à côte,
   * sur toute la largeur). Le champ garde son style d'erreur et reste relié au message, mais ne
   * l'affiche pas lui-même.
   */
  externalErrorId?: string;
  /** Contenu affiché à droite du libellé (ex. « facultatif »). */
  labelAside?: ReactNode;
  /**
   * Libellé lu par les lecteurs d'écran mais pas affiché : quand un intitulé commun est déjà
   * visible au-dessus de plusieurs champs (« Départ » au-dessus de sa date et de son heure).
   */
  hideLabel?: boolean;
}

/*
 * Trois sortes d'éléments à ne pas confondre dans un formulaire (ADR 0016) :
 *
 * - le **libellé** dit ce qu'on demande : 14 px semi-gras, encre. Plus petit et plus appuyé
 *   que la valeur (16 px, normal) : on distingue la question de la réponse sans les lire ;
 * - le **champ** est une case blanche au contour franc (`field`, ≥ 3:1 sur blanc, seuil
 *   d'accessibilité des contours) : on voit où écrire ou toucher ;
 * - le **sélecteur** (`SegmentedField`, devise) montre ses options sur une piste grise, sans
 *   contour : l'option choisie prend la couleur de sélection (fond laque clair, texte et
 *   liseré laque), comme partout dans l'appli.
 */

/** Libellé d'un champ ou intitulé d'un groupe de champs. */
export const LABEL_CLASS = 'text-ink text-sm font-semibold';
/** Précision à droite du libellé (« facultatif »). */
export const LABEL_ASIDE_CLASS = 'text-muted text-[13px]';

const CONTROL =
  'bg-surface text-ink placeholder:text-muted min-h-12 w-full rounded-xl border px-3.5 text-base transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-0';

export function controlClass(hasError: boolean, extra?: string) {
  return cn(
    CONTROL,
    hasError
      ? 'border-laque-deep focus-visible:outline-laque-deep'
      : 'border-field hover:border-ink-soft focus-visible:outline-laque',
    extra,
  );
}

/** Piste d'un sélecteur : les options posées sur un fond gris, sans contour. */
export const SELECTOR_TRACK_CLASS = 'bg-ground rounded-xl p-1';

/**
 * Option d'un sélecteur, sur un `<label>` placé juste après son `<input type="radio">`
 * (`peer sr-only`). Choisie : fond laque clair, texte laque profonde semi-gras et liseré
 * laque ; le liseré garde la sélection visible même sans les couleurs.
 */
export const SELECTOR_OPTION_CLASS = cn(
  'text-ink-soft flex cursor-pointer items-center justify-center rounded-[10px] font-medium select-none',
  'transition-colors duration-150 hover:bg-line-soft',
  'peer-checked:bg-laque-tint peer-checked:text-laque-deep peer-checked:font-semibold peer-checked:ring-1 peer-checked:ring-laque peer-checked:ring-inset',
  'peer-focus-visible:outline-laque peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1',
);

export function describedBy(
  id: string,
  { hint, error, externalErrorId }: Pick<FieldChrome, 'hint' | 'error' | 'externalErrorId'>,
) {
  if (error && externalErrorId) return externalErrorId;
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}
