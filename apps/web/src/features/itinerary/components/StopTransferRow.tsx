import { ChevronRight, Moon } from 'lucide-react';
import { isOvernight, type Stop, type Transfer } from '@ve-que/domain';
import { t } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import { formatShortDate } from '@/shared/lib/format-date';
import { Amount } from '@/shared/ui/Amount';
import { AddRow } from '@/shared/ui/SectionCard';
import { TRANSFER_MODE_ICON } from '../transfer-style';
import { BookingBadge } from './BookingBadge';

/**
 * Un trajet dans la carte « Trajets » de la fiche d'une étape (ADR 0016) : celui qui y mène ou
 * celui qui en repart. Même grammaire que les hébergements, pour qu'on lise la fiche d'un seul
 * regard :
 *
 * - en titre, l'itinéraire « TP. Hồ Chí Minh → Hội An » : il dit à lui seul s'il s'agit de
 *   l'arrivée ou du départ, sans intitulé « Pour arriver » ;
 * - dessous, le moyen de transport (icône et nom), le jour et les heures ;
 * - en bas, le statut à gauche et le prix calé à droite ;
 * - un chevron à droite : la ligne s'ouvre, comme celle d'un hébergement.
 *
 * Sans trajet prévu, la ligne devient « + Ajouter le trajet depuis… / vers… ». Un trajet
 * annulé ne garde que son itinéraire et son statut, en retrait.
 *
 * Utilisée seulement sur la fiche d'étape : entre deux étapes du planning, c'est
 * `TransferSlot`, plus compact.
 */
export function StopTransferRow({
  from,
  to,
  transfer,
  direction,
  onOpen,
}: {
  from: Stop;
  to: Stop;
  transfer: Transfer | undefined;
  /** `arrival` : le trajet qui mène à l'étape ; `departure` : celui qui en repart. */
  direction: 'arrival' | 'departure';
  onOpen: () => void;
}) {
  if (!transfer) {
    return (
      <AddRow
        label={direction === 'arrival' ? t.transfers.addFrom(from.name) : t.transfers.add(to.name)}
        onClick={onOpen}
      />
    );
  }

  const Icon = TRANSFER_MODE_ICON[transfer.mode];
  const cancelled = transfer.status === 'cancelled';
  const times = [transfer.departTime, transfer.arriveTime].filter(Boolean).join(' → ');
  const price = cancelled ? null : transfer.price;
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={t.transfers.edit(from.name, to.name)}
      className="hover:bg-ground active:bg-ground flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors duration-150"
    >
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span
          className={cn(
            'text-base leading-snug font-semibold [overflow-wrap:anywhere]',
            cancelled && 'text-muted',
          )}
        >
          {t.transfers.route(from.name, to.name)}
        </span>
        {!cancelled && (
          <span className="text-ink-soft tabular flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm leading-snug">
            {/* Chaque morceau reste entier : un retour à la ligne ne sépare pas « · » de son texte. */}
            <span className="flex items-center gap-1.5 whitespace-nowrap">
              <Icon className="size-4 shrink-0" strokeWidth={1.9} aria-hidden="true" />
              {t.transfers.modes[transfer.mode]}
            </span>
            <span className="whitespace-nowrap">· {formatShortDate(transfer.departDate)}</span>
            {times && <span className="whitespace-nowrap">· {times}</span>}
            {isOvernight(transfer) && (
              <span className="flex items-center gap-1 whitespace-nowrap">
                · <Moon className="size-3.5" strokeWidth={2} aria-hidden="true" />
                {t.transfers.overnight(formatShortDate(transfer.arriveDate))}
              </span>
            )}
          </span>
        )}
        <span className="mt-1.5 flex min-h-6 flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <BookingBadge status={transfer.status} />
          {price && <Amount money={price} size="md" />}
        </span>
      </span>
      <ChevronRight className="text-muted mt-0.5 size-5 shrink-0" aria-hidden="true" />
    </button>
  );
}
