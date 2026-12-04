import { useEffect, useState } from 'react';
import { useMediaQuery } from './use-media-query';

/**
 * Durée de la fermeture d'un panneau repliable, en ms. Doit rester égale à la transition de
 * `.collapse-panel[data-state='closed']` (styles/index.css) : c'est le temps pendant lequel le
 * contenu reste affiché pendant qu'il se replie.
 */
export const COLLAPSE_CLOSE_MS = 220;

/**
 * Panneau qui se déplie et se replie en douceur (programme d'une étape, ADR 0015).
 *
 * Le contenu replié n'est pas rendu (ni focusable ni lu par les lecteurs d'écran). Mais pour
 * qu'on le **voie** se replier, il doit rester affiché le temps de l'animation : ce hook dit
 * donc quand le rendre (`mounted`) et dans quel état le dessiner (`state`).
 *
 * - On ouvre : le panneau est rendu tout de suite en `open` ; le CSS le fait grandir depuis
 *   une hauteur nulle (`@starting-style`).
 * - On ferme : le panneau passe en `closed` (le CSS le replie), puis il est retiré au bout de
 *   `COLLAPSE_CLOSE_MS`. Rouvrir pendant ce temps annule le retrait : l'animation repart de
 *   là où elle en est.
 * - Mouvement réduit demandé par le système : pas d'animation, retrait immédiat.
 *
 * Le retrait se fait sur une minuterie plutôt que sur `transitionend`, qui ne vient jamais
 * quand il n'y a pas de transition (mouvement réduit, onglet en arrière-plan).
 */
export function useCollapse(open: boolean): { mounted: boolean; state: 'open' | 'closed' } {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  // `true` tant que le panneau se replie sous nos yeux.
  const [closing, setClosing] = useState(false);
  // Ouvert → fermé : on le note pendant le rendu (et non dans un effet) pour que le contenu
  // ne disparaisse pas une image avant de commencer à se replier.
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    setClosing(!open && !reducedMotion);
  }

  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(() => setClosing(false), COLLAPSE_CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [closing]);

  return { mounted: open || closing, state: open ? 'open' : 'closed' };
}
