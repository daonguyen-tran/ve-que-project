import { CloudOff, Loader2 } from 'lucide-react';
import type { OnlineState } from '@/shared/lib/use-online-search';
import type { ComboboxStatus } from './ComboboxField';

/**
 * Ligne d'état d'une recherche en ligne, à passer à `ComboboxField`. Rien à dire quand la
 * recherche est au repos ou a répondu : les suggestions parlent d'elles-mêmes.
 */
export function onlineSearchStatus(
  state: OnlineState,
  texts: { searching: string; offline: string; error: string },
): ComboboxStatus | null {
  if (state === 'loading') {
    return {
      text: texts.searching,
      icon: (
        <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
      ),
    };
  }
  if (state === 'offline') {
    return { text: texts.offline, icon: <CloudOff className="size-3.5" aria-hidden="true" /> };
  }
  if (state === 'error') return { text: texts.error };
  return null;
}
