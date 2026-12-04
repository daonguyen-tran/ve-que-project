import { CalendarDays, ChevronDown, ChevronRight } from 'lucide-react';
import { useId, useMemo, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  dayItems,
  stopColorOf,
  summarizeDay,
  tripToday,
  type DaySummary,
  type LocalDate,
  type Stop,
  type Trip,
  type TripDay,
} from '@ve-que/domain';
import { useTransfers } from '@/features/itinerary/hooks/use-itinerary';
import { STOP_COLOR_STYLE } from '@/features/itinerary/stop-style';
import { t } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import { formatLongDate } from '@/shared/lib/format-date';
import { useCollapse } from '@/shared/lib/use-collapse';
import { DateBlock } from '@/shared/ui/DateBlock';
import { AddRow, Section } from '@/shared/ui/SectionCard';
import { usePlannedItems, useTripCalendar } from '../hooks/use-day-plan';
import { readOpenDays, toggleOpenDay } from '../open-days';
import type { PlannedItemSheetTarget } from '../planned-item-form';
import { DayContent } from './DayContent';
import { DayLoad } from './DayLoad';
import { PlannedItemSheet } from './PlannedItemSheet';

/**
 * Programme d'une étape, dans sa fiche : une carte par jour, du jour d'arrivée au jour de
 * départ inclus. C'est ici qu'on organise ses journées (« qu'est-ce qu'on fait à Hoi An ? »).
 *
 * - Les jours sont **repliés** : une ligne par jour, avec ce qui y est prévu en un mot
 *   (« 3 prévus », « À prévoir »). Toucher la ligne déplie le jour (ADR 0015). Seul
 *   **aujourd'hui** est déplié d'office ; les jours ouverts sont gardés dans l'adresse
 *   (`open-days.ts`) pour être retrouvés au retour.
 * - Déplié, un jour montre son trajet éventuel et ses éléments dans l'ordre chronologique
 *   (`DayContent`), puis « Ajouter » et un lien vers la journée dans « Jour par jour ».
 * - Les jours de transition (départ de l'étape précédente, départ vers la suivante) figurent
 *   dans les deux étapes : une activité est rattachée à une date, pas à une étape, donc rien
 *   n'est dupliqué.
 */
export function StopProgram({
  trip,
  stop,
  now,
  className,
}: {
  trip: Trip;
  stop: Stop;
  /** Instant présent, pour savoir quel jour est aujourd'hui (injectable dans les tests). */
  now?: Date;
  className?: string;
}) {
  const calendar = useTripCalendar(trip);
  const items = usePlannedItems(trip.id);
  const transfers = useTransfers(trip.id);
  const [sheet, setSheet] = useState<PlannedItemSheetTarget | null>(null);
  const [params, setParams] = useSearchParams();

  const days = useMemo(
    () =>
      calendar?.days.filter(
        (day) => day.date >= stop.arrivalDate && day.date <= stop.departureDate,
      ) ?? [],
    [calendar, stop.arrivalDate, stop.departureDate],
  );
  const byDay = useMemo(
    () => new Map(days.map((day) => [day.date, dayItems(items ?? [], day.date)] as const)),
    [days, items],
  );

  if (!calendar || !items || !transfers) return null;

  // Aujourd'hui, à l'heure du Vietnam (fuseau du voyage) : déplié d'office s'il est de l'étape.
  const today = tripToday(trip, now ?? new Date());
  const defaults: LocalDate[] = days.some((day) => day.date === today) ? [today] : [];
  const openDays = readOpenDays(params, defaults);
  // `replace` : ouvrir un jour n'est pas changer d'écran, le retour ne doit pas le refermer.
  const toggle = (date: LocalDate) =>
    setParams((current) => toggleOpenDay(current, defaults, date), { replace: true });

  // Au village, on vient d'abord voir la famille : c'est ce qu'« Ajouter » propose.
  const defaultKind = stop.kind === 'village' ? 'family' : 'activity';

  const color = STOP_COLOR_STYLE[stopColorOf(stop)];

  return (
    <Section
      id="stop-program"
      icon={CalendarDays}
      title={t.plan.programTitle}
      aside={t.common.days(days.length)}
      className={className}
    >
      <ol className="m-0 flex list-none flex-col gap-3 p-0">
        {days.map((day) => (
          <li key={day.date}>
            <ProgramDay
              day={day}
              total={calendar.days.length}
              tag={dayTag(day, stop)}
              isToday={day.date === today}
              summary={summarizeDay(items, day.date)}
              open={openDays.has(day.date)}
              onToggle={() => toggle(day.date)}
              dateClassName={cn(color.tint, color.ink)}
              onAdd={() =>
                setSheet({
                  mode: 'create',
                  date: day.date,
                  kind: defaultKind,
                })
              }
            >
              <DayContent
                day={day}
                calendar={calendar}
                items={byDay.get(day.date) ?? []}
                transfers={transfers}
                accent={stopColorOf(stop)}
                onOpenSheet={setSheet}
              />
            </ProgramDay>
          </li>
        ))}
      </ol>
      <PlannedItemSheet
        trip={trip}
        calendar={calendar}
        target={sheet}
        onClose={() => setSheet(null)}
      />
    </Section>
  );
}

/**
 * Un jour du programme.
 *
 * Replié : une seule ligne, qui est le bouton pour déplier. Pavé de date à la couleur de
 * l'étape (le repère qu'on retrouve en faisant défiler), date en toutes lettres,
 * « Jour 4 sur 21 », pastille « Arrivée » / « Départ », ce qui est prévu en un mot, chevron.
 *
 * Déplié : sous cette ligne, le contenu (trajet, éléments par heure), puis le pied :
 * « + Ajouter une activité » et le lien vers la journée. Il s'ouvre et se referme en douceur
 * (`useCollapse`) ; replié, il n'est pas rendu, et pendant qu'il se replie il est déjà inerte
 * (ni clic, ni focus, ni lecteur d'écran).
 *
 * Pas de `Card` ici : ses filets sont posés entre ses enfants, et celui sous la ligne du jour
 * sauterait d'un pixel à la fin de l'animation. Le filet est dans le panneau, qui l'emporte
 * avec lui en se repliant.
 */
function ProgramDay({
  day,
  total,
  tag,
  isToday,
  summary,
  open,
  onToggle,
  dateClassName,
  onAdd,
  children,
}: {
  day: TripDay;
  total: number;
  tag: string | undefined;
  isToday: boolean;
  summary: DaySummary;
  open: boolean;
  onToggle: () => void;
  dateClassName: string;
  onAdd: () => void;
  children: ReactNode;
}) {
  const label = formatLongDate(day.date);
  const contentId = useId();
  const panel = useCollapse(open);
  return (
    <article
      aria-label={label}
      aria-current={isToday ? 'date' : undefined}
      className="border-line bg-surface overflow-hidden rounded-[var(--radius-card)] border"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={contentId}
        className="group hover:bg-ground active:bg-ground flex min-h-[76px] w-full items-center gap-3.5 px-3.5 py-3 text-left transition-colors duration-150"
      >
        <DateBlock date={day.date} className={dateClassName} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-base leading-snug font-semibold">{label}</span>
          <span className="text-muted tabular flex flex-wrap items-center gap-x-1.5 text-[13px]">
            {t.plan.dayOf(day.dayNumber, total)}
            {/* Le curcuma ne marque que le « maintenant » (DESIGN.md). */}
            {isToday && <span className="text-curcuma-ink font-semibold">· {t.plan.today}</span>}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          {tag && (
            <span className="border-line text-ink-soft rounded-full border px-2.5 py-0.5 text-xs font-medium">
              {tag}
            </span>
          )}
          <DayLoad summary={summary} />
        </span>
        <ChevronDown
          className={cn(
            'text-muted group-hover:text-ink size-5 shrink-0 transition-transform duration-200 ease-[var(--ease-out-expo)] motion-reduce:transition-none',
            open && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>
      {panel.mounted && (
        <div id={contentId} data-state={panel.state} inert={!open} className="collapse-panel">
          <div className="border-line-soft flex flex-col border-t">
            <div className="px-4 py-3.5">{children}</div>
            <div className="border-line-soft flex items-stretch border-t">
              <div className="min-w-0 flex-1">
                <AddRow
                  label={t.plan.add}
                  ariaLabel={t.plan.addOn(label.toLowerCase())}
                  onClick={onAdd}
                />
              </div>
              <Link
                to={`/planning/jours/${day.date}`}
                aria-label={t.plan.openDayOf(label.toLowerCase())}
                className="text-muted hover:text-ink hover:bg-ground flex shrink-0 items-center gap-0.5 px-4 text-sm font-medium whitespace-nowrap no-underline transition-colors duration-150"
              >
                {t.plan.openDay}
                <ChevronRight className="size-4" strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

/** « Arrivée » le premier jour, « Départ » le dernier. */
function dayTag(day: TripDay, stop: Stop): string | undefined {
  if (day.date === stop.arrivalDate) return t.plan.arrivalDay;
  if (day.date === stop.departureDate) return t.plan.departureDay;
  return undefined;
}
