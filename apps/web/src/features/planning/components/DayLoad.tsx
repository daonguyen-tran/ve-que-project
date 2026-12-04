import type { DaySummary } from '@ve-que/domain';
import { t } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';

/**
 * Ce qui est prévu un jour, en un mot. Un jour vide dit « À prévoir » (objectif O3 : chaque jour
 * préparé avant le départ), en gris plus pâle pour qu'on repère d'un coup d'œil ce qui reste.
 *
 * Partagé par la vue « Jour par jour » et les jours repliés du programme d'une étape.
 */
export function DayLoad({ summary }: { summary: DaySummary }) {
  const text =
    summary.count === 0
      ? t.plan.load.empty
      : summary.onlyFreeTime
        ? t.plan.load.free
        : t.plan.load.count(summary.count);
  return (
    <span
      className={cn(
        'tabular shrink-0 text-[13px] whitespace-nowrap',
        summary.count === 0 ? 'text-muted' : 'text-ink-soft font-medium',
      )}
    >
      {text}
    </span>
  );
}
