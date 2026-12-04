import { BedDouble, Globe } from 'lucide-react';
import { useState } from 'react';
import type { AccommodationSuggestion, GeoPoint } from '@ve-que/domain';
import type { OnlineAccommodationSearch } from '@/infrastructure/geocoding/photon-accommodation-search';
import { t } from '@/shared/i18n';
import { ComboboxField } from '@/shared/ui/form/ComboboxField';
import { onlineSearchStatus } from '@/shared/ui/form/online-search-status';
import { useAccommodationSuggestions } from '../hooks/use-accommodation-suggestions';

/**
 * Champ « Nom » d'un hébergement, avec les hébergements trouvés en ligne près de l'étape
 * (ADR 0012). Choisir une suggestion n'est jamais obligatoire ; c'est l'appelant qui décide
 * quoi remplir avec elle (`onPick`).
 */
export function AccommodationNameField({
  label,
  placeholder,
  error,
  value,
  onChange,
  onBlur,
  onPick,
  near,
  online,
}: {
  label: string;
  placeholder?: string;
  error?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  onPick: (suggestion: AccommodationSuggestion) => void;
  /** Position de l'étape, pour proposer d'abord les hébergements proches. */
  near?: GeoPoint | null;
  /** Recherche en ligne à utiliser (remplaçable dans les tests). */
  online?: OnlineAccommodationSearch;
}) {
  const [open, setOpen] = useState(false);
  const suggestions = useAccommodationSuggestions(value, { enabled: open, near, online });
  const texts = t.accommodations.suggestions;

  return (
    <ComboboxField
      label={label}
      placeholder={placeholder}
      error={error}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      open={open}
      onOpenChange={setOpen}
      groups={[{ id: 'online', title: texts.group, icon: Globe, items: suggestions.results }]}
      getKey={(suggestion) => suggestion.key}
      renderOption={(suggestion) => <AccommodationOption suggestion={suggestion} />}
      onPick={onPick}
      status={onlineSearchStatus(suggestions.state, {
        searching: texts.searching,
        offline: texts.offline,
        error: texts.error,
      })}
      listLabel={texts.listLabel}
      countText={texts.count}
    />
  );
}

function AccommodationOption({ suggestion }: { suggestion: AccommodationSuggestion }) {
  const kind = t.accommodations.suggestions.kinds[suggestion.kind];
  return (
    <>
      <BedDouble className="text-muted size-[18px] shrink-0" strokeWidth={1.9} aria-hidden="true" />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-[15px] font-medium">{suggestion.name}</span>
        <span className="text-muted truncate text-[13px]">
          {/* Le type d'abord : si l'adresse est trop longue, c'est sa fin qui est coupée. */}
          {kind}
          {suggestion.address && (
            <>
              {' · '}
              {/* L'adresse vient d'OpenStreetMap, en vietnamien : bonne lecture vocale. */}
              <span lang="vi">{suggestion.address}</span>
            </>
          )}
        </span>
      </span>
    </>
  );
}
