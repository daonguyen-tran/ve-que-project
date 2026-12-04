import type { LucideIcon } from 'lucide-react';
import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { controlClass, describedBy } from '@/shared/ui/form/field-chrome';
import { FieldFrame } from '@/shared/ui/form/fields';
import { PICKER_PANEL_CLASS } from '@/shared/ui/picker/picker-cell';

/** Groupe de suggestions affiché sous un intertitre (« Mes lieux », « En ligne »…). */
export interface ComboboxGroup<T> {
  id: string;
  title: string;
  icon: LucideIcon;
  items: readonly T[];
}

/** Ligne d'état sous les suggestions (« Recherche en ligne… », « Hors ligne… »). */
export interface ComboboxStatus {
  text: string;
  icon?: ReactNode;
}

/**
 * Champ texte avec suggestions, partagé par le nom d'une étape et celui d'un hébergement.
 *
 * Motif ARIA « combobox » (liste de suggestions) :
 * - le focus reste dans le champ ; flèches haut et bas pour parcourir les suggestions,
 *   Entrée pour choisir, Échap pour fermer la liste ;
 * - la suggestion active est signalée par `aria-activedescendant` (pas par le focus) ;
 * - les suggestions sont groupées par provenance, chaque groupe sous un intertitre.
 *
 * Choisir n'est jamais obligatoire : le texte tapé reste la valeur du champ. Le composant ne
 * fait qu'afficher et gérer le clavier ; l'appelant fournit les suggestions et décide quoi
 * remplir avec celle qui est choisie (`onPick`).
 *
 * L'ouverture de la liste est **contrôlée** (`open`, `onOpenChange`) : l'appelant s'en sert
 * pour ne lancer la recherche en ligne que lorsque la liste est ouverte.
 */
export function ComboboxField<T>({
  label,
  placeholder,
  error,
  lang,
  value,
  onChange,
  onBlur,
  open,
  onOpenChange,
  groups,
  getKey,
  renderOption,
  onPick,
  status,
  listLabel,
  countText,
}: {
  label: string;
  placeholder?: string;
  error?: string;
  /** Langue du texte saisi (« vi » pour un nom vietnamien : bonne lecture vocale). */
  lang?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: ReadonlyArray<ComboboxGroup<T>>;
  getKey: (item: T) => string;
  /** Contenu d'une suggestion (icône, titre, précision) ; la ligne cliquable est fournie. */
  renderOption: (item: T) => ReactNode;
  onPick: (item: T) => void;
  status: ComboboxStatus | null;
  /** Nom accessible de la liste (« Suggestions de lieux »). */
  listLabel: string;
  /** Annonce du nombre de suggestions pour les lecteurs d'écran. */
  countText: (count: number) => string;
}) {
  const id = useId();
  const listId = useId();
  const statusId = useId();
  const [activeIndex, setActiveIndex] = useState(-1);

  const visibleGroups = groups.filter((group) => group.items.length > 0);
  // Liste à plat, dans l'ordre d'affichage : c'est elle que parcourent les flèches.
  const flat = visibleGroups.flatMap((group) => group.items);
  const expanded = open && value.trim().length > 0 && (flat.length > 0 || status !== null);
  const optionId = (item: T) => `${listId}-${getKey(item)}`;
  const active = expanded ? flat[activeIndex] : undefined;

  const pick = (item: T) => {
    onPick(item);
    onOpenChange(false);
    setActiveIndex(-1);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      onOpenChange(true);
      if (flat.length === 0) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      // On boucle : après la dernière suggestion, on revient à la première.
      setActiveIndex((index) => (index + step + flat.length) % flat.length);
    } else if (event.key === 'Enter' && active) {
      // Entrée choisit la suggestion active au lieu d'envoyer le formulaire.
      event.preventDefault();
      pick(active);
    } else if (event.key === 'Escape' && expanded) {
      // On ferme la liste sans fermer le panneau (<dialog>) qui contient le formulaire.
      event.preventDefault();
      event.stopPropagation();
      onOpenChange(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <FieldFrame id={id} label={label} error={error}>
        <input
          id={id}
          type="text"
          role="combobox"
          lang={lang}
          autoComplete="off"
          spellCheck={false}
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-activedescendant={active ? optionId(active) : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, { error }) ?? statusId}
          placeholder={placeholder}
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
            onOpenChange(true);
            setActiveIndex(-1);
          }}
          onFocus={() => onOpenChange(true)}
          onBlur={() => {
            onOpenChange(false);
            onBlur?.();
          }}
          onKeyDown={onKeyDown}
          className={controlClass(Boolean(error))}
        />
      </FieldFrame>

      <div hidden={!expanded} className={cn(PICKER_PANEL_CLASS, 'flex flex-col gap-1 py-1.5')}>
        <ul id={listId} role="listbox" aria-label={listLabel} className="m-0 list-none p-0">
          {visibleGroups.map((group) => {
            const GroupIcon = group.icon;
            return (
              <li key={group.id} role="group" aria-labelledby={`${listId}-${group.id}`}>
                <span
                  id={`${listId}-${group.id}`}
                  role="presentation"
                  className="text-muted flex items-center gap-1.5 px-2 pt-1.5 pb-1 text-xs font-medium"
                >
                  <GroupIcon className="size-3.5" strokeWidth={2} aria-hidden="true" />
                  {group.title}
                </span>
                <ul role="none" className="m-0 list-none p-0">
                  {group.items.map((item) => (
                    <li
                      key={getKey(item)}
                      id={optionId(item)}
                      role="option"
                      aria-selected={item === active}
                      // `mousedown` plutôt que `click` : il passe avant la perte de focus du
                      // champ, qui fermerait la liste avant que le clic n'arrive.
                      onMouseDown={(event) => {
                        event.preventDefault();
                        pick(item);
                      }}
                      className={cn(
                        'flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5',
                        item === active ? 'bg-laque-tint' : 'hover:bg-ground',
                      )}
                    >
                      {renderOption(item)}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
        {status && (
          <p className="text-muted m-0 flex items-center gap-1.5 px-2 py-1.5 text-[13px]">
            {status.icon}
            {status.text}
          </p>
        )}
      </div>
      {/* Annonce pour les lecteurs d'écran : nombre de suggestions et état de la recherche. */}
      <p id={statusId} className="sr-only" aria-live="polite">
        {expanded ? [countText(flat.length), status?.text].filter(Boolean).join('. ') : ''}
      </p>
    </div>
  );
}
