import { useCallback } from 'react';
import { useNavigate } from 'react-router';

/**
 * Y a-t-il, dans cet onglet, un écran de l'appli **avant** celui-ci ?
 *
 * React Router numérote les entrées de l'historique dans `history.state.idx` : 0 pour la
 * première entrée de la session, +1 à chaque navigation, inchangé quand une navigation
 * **remplace** l'entrée (`replace`, utilisé par les vues du planning, les filtres des idées…).
 * Cet index survit au rechargement de la page.
 *
 * Pourquoi pas `location.key !== 'default'`, souvent conseillé ? Parce qu'une navigation en
 * `replace` sur la toute première entrée change la clé sans créer d'écran précédent : on
 * croirait pouvoir revenir en arrière, et `navigate(-1)` ferait quitter l'appli.
 */
export function hasInAppHistory(): boolean {
  const state: unknown = window.history.state;
  return (
    typeof state === 'object' &&
    state !== null &&
    'idx' in state &&
    typeof state.idx === 'number' &&
    state.idx > 0
  );
}

/**
 * Retour « comme le bouton retour d'Android » : vers l'écran d'où l'on vient (avec son
 * défilement, sa vue, ses filtres). S'il n'y en a pas (lien direct, appli rouverte sur cet
 * écran), on va à `fallback`, l'écran parent, en **remplaçant** l'entrée : un second retour
 * ne ramène pas à l'écran qu'on vient de quitter.
 */
export function useGoBack(fallback: string): () => void {
  const navigate = useNavigate();
  return useCallback(() => {
    if (hasInAppHistory()) void navigate(-1);
    else void navigate(fallback, { replace: true });
  }, [navigate, fallback]);
}
