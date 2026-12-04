import { useLiveQuery } from 'dexie-react-hooks';
import { BedDouble, ChevronRight, MapPinOff, NotebookPen, Pencil, Route } from 'lucide-react';
import { useState } from 'react';
import { useParams } from 'react-router';
import {
  accommodationAddress,
  sortAccommodations,
  sortStops,
  stopNights,
  stopTransitions,
  type Accommodation,
  type Stop,
} from '@ve-que/domain';
import { useRepositories } from '@/app/providers/repositories-context';
import { StopProgram } from '@/features/planning/components/StopProgram';
import { useTrip } from '@/features/trips/hooks/use-trips';
import { t } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import { formatDateRange } from '@/shared/lib/format-date';
import { useGoBack } from '@/shared/lib/use-go-back';
import { Amount } from '@/shared/ui/Amount';
import { Button, ButtonLink } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { PageHeader } from '@/shared/ui/PageHeader';
import { AddRow, Card, Section } from '@/shared/ui/SectionCard';
import {
  AccommodationSheet,
  type AccommodationSheetTarget,
} from '../components/AccommodationSheet';
import { BookingBadge } from '../components/BookingBadge';
import { StopSheet, type StopSheetTarget } from '../components/StopSheet';
import { TransferSheet, type TransferSheetTarget } from '../components/TransferSheet';
import { TransferSlot } from '../components/TransferSlot';
import { useAccommodations, useTransfers } from '../hooks/use-itinerary';
import { useStops } from '../hooks/use-stops';
import { STOP_KIND_STYLE } from '../stop-style';

/**
 * Fiche d'une étape : son nom en vietnamien en titre (celui qu'on montre sur place, ADR 0011),
 * hébergements, trajets d'arrivée et de départ, puis le programme de ses journées (où l'on
 * ajoute les activités), et les notes.
 *
 * Mise en page : chaque rubrique suit la même grammaire (`Section` > `Card` > `AddRow`, voir
 * `shared/ui/SectionCard`), et la couleur de l'étape sert de repère (pavés de date du
 * programme).
 */
export function StopDetailPage() {
  const { stopId } = useParams();
  // Après suppression de l'étape, on revient à l'écran d'où l'on venait (ADR 0014).
  const goBack = useGoBack('/planning');
  const repositories = useRepositories();
  const stop = useLiveQuery(
    async () => (stopId ? ((await repositories.stops.getById(stopId)) ?? null) : null),
    [repositories, stopId],
  );
  const trip = useTrip(stop?.tripId);
  const stops = useStops(stop?.tripId);
  const accommodations = useAccommodations(stop?.tripId);
  const transfers = useTransfers(stop?.tripId);

  const [stopTarget, setStopTarget] = useState<StopSheetTarget | null>(null);
  const [accommodationTarget, setAccommodationTarget] = useState<AccommodationSheetTarget | null>(
    null,
  );
  const [transferTarget, setTransferTarget] = useState<TransferSheetTarget | null>(null);

  if (stop === undefined) return <PageHeader title="" backFallback="/planning" />;
  if (stop === null) {
    return (
      <>
        <PageHeader title={t.stops.title} backFallback="/planning" />
        <div className="mx-auto max-w-3xl px-4 py-4">
          <EmptyState
            icon={<MapPinOff className="size-5" strokeWidth={1.9} aria-hidden="true" />}
            title={t.stopDetail.notFound}
            body=""
            actions={<ButtonLink to="/planning">{t.stopDetail.back}</ButtonLink>}
          />
        </div>
      </>
    );
  }
  if (!trip || !stops || !accommodations || !transfers)
    return <PageHeader title={stop.name} backFallback="/planning" />;

  // Le réservé en tête, les annulés en dernier : l'ordre dit déjà ce qui compte.
  const own = sortAccommodations(accommodations.filter((a) => a.stopId === stop.id));
  const transitions = stopTransitions(sortStops(stops), transfers);
  const arrival = transitions.find((tr) => tr.to.id === stop.id);
  const departure = transitions.find((tr) => tr.from.id === stop.id);

  return (
    <>
      <PageHeader
        wide
        title={stop.name}
        subtitle={[
          STOP_KIND_STYLE[stop.kind].label,
          formatDateRange(stop.arrivalDate, stop.departureDate),
          t.stops.nights(stopNights(stop)),
        ].join(' · ')}
        backFallback="/planning"
        action={
          <Button
            variant="quiet"
            onClick={() => setStopTarget({ mode: 'edit', stop })}
            aria-label={t.stops.editTitle}
          >
            <Pencil className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />
            <span className="hidden sm:inline">{t.common.edit}</span>
          </Button>
        }
      />

      {/*
       * Mobile : une colonne, logistique puis programme puis notes.
       * PC : la logistique et les notes à gauche, le programme (le cœur de la fiche) à droite.
       * L'ordre du DOM reste celui de la lecture sur mobile ; seule la grille déplace les notes.
       */}
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-4 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-10">
        <div className="flex min-w-0 flex-col gap-8 lg:col-start-1 lg:row-start-1">
          <Section id="stop-accommodations" icon={BedDouble} title={t.accommodations.title}>
            <Card>
              {own.length === 0 && (
                <p className="text-muted m-0 px-4 py-3.5 text-[15px]">
                  {t.accommodations.emptyBody}
                </p>
              )}
              {own.map((accommodation) => (
                <AccommodationRow
                  key={accommodation.id}
                  accommodation={accommodation}
                  onEdit={() => setAccommodationTarget({ mode: 'edit', accommodation })}
                />
              ))}
              <AddRow
                label={t.accommodations.add}
                onClick={() => setAccommodationTarget({ mode: 'create' })}
              />
            </Card>
          </Section>

          <Section id="stop-transfers" icon={Route} title={t.transfers.title}>
            <Card>
              <TransferRow
                title={t.transfers.arrivalTitle}
                transition={arrival}
                emptyText={t.transfers.noneFirst}
                onOpen={setTransferTarget}
              />
              <TransferRow
                title={t.transfers.departureTitle}
                transition={departure}
                emptyText={t.transfers.noneLast}
                onOpen={setTransferTarget}
              />
            </Card>
          </Section>
        </div>

        <StopProgram
          trip={trip}
          stop={stop}
          className="lg:col-start-2 lg:row-span-2 lg:row-start-1"
        />

        {stop.notes && (
          <Section
            id="stop-notes"
            icon={NotebookPen}
            title={t.stopDetail.notes}
            className="lg:col-start-1 lg:row-start-2"
          >
            <Card>
              <p className="text-ink-soft m-0 px-4 py-3.5 text-[15px] leading-relaxed whitespace-pre-line">
                {stop.notes}
              </p>
            </Card>
          </Section>
        )}
      </div>

      <StopSheet
        trip={trip}
        stops={stops}
        target={stopTarget}
        onClose={() => setStopTarget(null)}
        onDeleted={goBack}
      />
      <AccommodationSheet
        stop={stop}
        target={accommodationTarget}
        onClose={() => setAccommodationTarget(null)}
      />
      <TransferSheet trip={trip} target={transferTarget} onClose={() => setTransferTarget(null)} />
    </>
  );
}

/**
 * Un hébergement, ligne de la carte « Hébergement ». Toucher la ligne ouvre sa fiche.
 *
 * Hiérarchie (ADR 0013) : le nom, puis l'adresse à montrer sur place juste en dessous ; en
 * bas, le statut à gauche et le prix calé à droite, pour comparer les options d'un coup d'œil.
 * Rien n'est coupé : l'adresse est justement ce qu'on montre au chauffeur, elle doit être
 * lisible en entier. Un hébergement annulé ne garde que son nom et son statut, en retrait.
 */
function AccommodationRow({
  accommodation,
  onEdit,
}: {
  accommodation: Accommodation;
  onEdit: () => void;
}) {
  const address = accommodationAddress(accommodation);
  const cancelled = accommodation.status === 'cancelled';
  const price = cancelled ? null : accommodation.price;
  return (
    <button
      type="button"
      onClick={onEdit}
      aria-label={t.accommodations.edit(accommodation.name)}
      className="hover:bg-ground active:bg-ground flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors duration-150"
    >
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span
          className={cn(
            'text-base leading-snug font-semibold [overflow-wrap:anywhere]',
            cancelled && 'text-muted',
          )}
        >
          {accommodation.name}
        </span>
        {address && !cancelled && (
          <span lang="vi" className="text-ink-soft text-sm leading-snug [overflow-wrap:anywhere]">
            {address}
          </span>
        )}
        <span className="mt-1.5 flex min-h-6 flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <BookingBadge status={accommodation.status} />
          {price && <Amount money={price} size="md" />}
        </span>
      </span>
      <ChevronRight className="text-muted mt-0.5 size-5 shrink-0" aria-hidden="true" />
    </button>
  );
}

/** Trajet d'arrivée ou de départ : son libellé, puis le trajet ou l'action pour l'ajouter. */
function TransferRow({
  title,
  transition,
  emptyText,
  onOpen,
}: {
  title: string;
  transition:
    { from: Stop; to: Stop; transfer: Parameters<typeof TransferSlot>[0]['transfer'] } | undefined;
  emptyText: string;
  onOpen: (target: TransferSheetTarget) => void;
}) {
  return (
    <div className="flex flex-col gap-0.5 px-1 py-2">
      <span className="text-muted px-3 pt-1 text-[13px]">
        {transition
          ? `${title} · ${t.transfers.route(transition.from.name, transition.to.name)}`
          : title}
      </span>
      {transition ? (
        <TransferSlot
          from={transition.from}
          to={transition.to}
          transfer={transition.transfer}
          onOpen={() =>
            onOpen({ from: transition.from, to: transition.to, transfer: transition.transfer })
          }
        />
      ) : (
        <p className="text-muted m-0 px-3 pb-1 text-sm">{emptyText}</p>
      )}
    </div>
  );
}
