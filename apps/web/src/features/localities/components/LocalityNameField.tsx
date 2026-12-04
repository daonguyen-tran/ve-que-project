import { Bookmark, Globe, MapPin } from 'lucide-react';
import { useState } from 'react';
import { preferredLocalityName, type LocalitySuggestion } from '@ve-que/domain';
import { STOP_KIND_STYLE } from '@/features/itinerary/stop-style';
import type { OnlineLocalitySearch } from '@/infrastructure/geocoding/photon-locality-search';
import { t } from '@/shared/i18n';
import { ComboboxField, type ComboboxGroup } from '@/shared/ui/form/ComboboxField';
import { onlineSearchStatus } from '@/shared/ui/form/online-search-status';
import { useLocalitySuggestions } from '../hooks/use-locality-suggestions';

/**
 * Champ « Nom » d'une étape, avec suggestions de lieux sous le champ (ADR 0009), groupées par
 * provenance : mes lieux, lieux connus, en ligne. Le clavier et l'accessibilité sont gérés par
 * `ComboboxField` ; c'est l'appelant qui décide quoi remplir avec la suggestion (`onPick`).
 */
export function LocalityNameField({
  label,
  placeholder,
  error,
  value,
  onChange,
  onBlur,
  onPick,
  online,
}: {
  label: string;
  placeholder?: string;
  error?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  onPick: (suggestion: LocalitySuggestion) => void;
  /** Recherche en ligne à utiliser (remplaçable dans les tests). */
  online?: OnlineLocalitySearch;
}) {
  const [open, setOpen] = useState(false);
  const suggestions = useLocalitySuggestions(value, { enabled: open, online });

  const groups: ComboboxGroup<LocalitySuggestion>[] = [
    { id: 'saved', title: t.localities.groups.saved, icon: Bookmark, items: suggestions.saved },
    {
      id: 'builtin',
      title: t.localities.groups.builtin,
      icon: MapPin,
      items: suggestions.builtin,
    },
    { id: 'online', title: t.localities.groups.online, icon: Globe, items: suggestions.online },
  ];

  return (
    <ComboboxField
      label={label}
      placeholder={placeholder}
      error={error}
      lang="vi"
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      open={open}
      onOpenChange={setOpen}
      groups={groups}
      getKey={(suggestion) => suggestion.key}
      renderOption={(suggestion) => <LocalityOption suggestion={suggestion} />}
      onPick={onPick}
      status={onlineSearchStatus(suggestions.onlineState, {
        searching: t.localities.searching,
        offline: t.localities.offline,
        error: t.localities.onlineError,
      })}
      listLabel={t.localities.listLabel}
      countText={t.localities.count}
    />
  );
}

function LocalityOption({ suggestion }: { suggestion: LocalitySuggestion }) {
  const { icon: KindIcon, label: kindLabel } = STOP_KIND_STYLE[suggestion.kind];
  // Le nom vietnamien en titre (c'est celui que prendra l'étape) ; le nom usuel en second,
  // pour reconnaître le lieu (« Thành phố Hồ Chí Minh » · « Hô Chi Minh-Ville »).
  const title = preferredLocalityName(suggestion);
  const secondary = [
    title !== suggestion.name ? suggestion.name : null,
    suggestion.detail,
    kindLabel,
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <>
      <KindIcon className="text-muted size-[18px] shrink-0" strokeWidth={1.9} aria-hidden="true" />
      <span className="flex min-w-0 flex-col">
        <span lang="vi" className="truncate text-[15px] font-medium">
          {title}
        </span>
        <span className="text-muted truncate text-[13px]">{secondary}</span>
      </span>
    </>
  );
}
