import { zodResolver } from '@hookform/resolvers/zod';
import { Trash2 } from 'lucide-react';
import { useEffect, useId, useMemo, useState, type ReactNode } from 'react';
import { useController, useForm, useWatch } from 'react-hook-form';
import { isLocalDate, toLocalDate, type Stop, type Transfer, type Trip } from '@ve-que/domain';
import { t } from '@/shared/i18n';
import { moneyFromField, moneyToField } from '@/shared/lib/money-field';
import { Button } from '@/shared/ui/Button';
import { ConfirmSheet } from '@/shared/ui/ConfirmSheet';
import { AmountField } from '@/shared/ui/form/AmountField';
import { DateField } from '@/shared/ui/calendar';
import { LABEL_CLASS } from '@/shared/ui/form/field-chrome';
import { FieldGroupError, TextField } from '@/shared/ui/form/fields';
import { SegmentedField } from '@/shared/ui/form/SegmentedField';
import { Sheet } from '@/shared/ui/Sheet';
import { TimeField } from '@/shared/ui/time';
import { useTransferService } from '../hooks/use-itinerary';
import { makeTransferFormSchema, type TransferFormValues } from '../itinerary-forms';
import { BOOKING_STATUS_OPTIONS, TRANSFER_MODE_OPTIONS } from '../transfer-style';

/** Trajet à créer entre deux étapes, ou trajet existant à modifier. */
export interface TransferSheetTarget {
  from: Stop;
  to: Stop;
  transfer?: Transfer;
}

function initialValues(target: TransferSheetTarget | null): TransferFormValues {
  const transfer = target?.transfer;
  // Par défaut, on part le jour où l'on quitte l'étape de départ.
  const day = target ? target.from.departureDate : '';
  return {
    mode: transfer?.mode ?? 'flight',
    departDate: transfer?.departDate ?? day,
    departTime: transfer?.departTime ?? '',
    arriveDate: transfer?.arriveDate ?? day,
    arriveTime: transfer?.arriveTime ?? '',
    price: moneyToField(transfer?.price ?? null, 'VND'),
    status: transfer?.status ?? 'considered',
    notes: transfer?.notes ?? '',
  };
}

/**
 * Ajout et modification du trajet entre deux étapes (F-2.3).
 *
 * Trois blocs, séparés par l'espace plutôt que par des filets (ADR 0016) :
 * 1. le trajet : moyen de transport, puis **Départ** et **Arrivée**, chacun sous un seul
 *    intitulé, avec sa date et son heure côte à côte (leurs libellés complets, « Date de
 *    départ »…, restent lus par les lecteurs d'écran) ;
 * 2. la décision : statut, puis prix ;
 * 3. les notes.
 */
export function TransferSheet({
  trip,
  target,
  onClose,
}: {
  trip: Trip;
  target: TransferSheetTarget | null;
  onClose: () => void;
}) {
  const service = useTransferService();
  const formId = useId();
  const datesErrorId = useId();
  const [saveError, setSaveError] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fromStopId = target?.from.id ?? '';
  const toStopId = target?.to.id ?? '';

  // Le schéma dépend du voyage et des deux étapes reliées.
  const schema = useMemo(
    () => makeTransferFormSchema(trip, { fromStopId, toStopId }),
    [trip, fromStopId, toStopId],
  );
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<TransferFormValues>({
    resolver: zodResolver(schema),
    defaultValues: initialValues(null),
  });
  // Dates et heures pilotées par les sélecteurs maison (composants contrôlés).
  const departDate = useController({ control, name: 'departDate' });
  const arriveDate = useController({ control, name: 'arriveDate' });
  const departTime = useController({ control, name: 'departTime' });
  const arriveTime = useController({ control, name: 'arriveTime' });

  useEffect(() => {
    if (target) reset(initialValues(target));
  }, [target, reset]);

  const close = () => {
    setSaveError(false);
    onClose();
  };

  const onSubmit = handleSubmit(async (values) => {
    if (!target) return;
    setSaveError(false);
    const input = {
      fromStopId: target.from.id,
      toStopId: target.to.id,
      mode: values.mode,
      departDate: toLocalDate(values.departDate),
      departTime: values.departTime || null,
      arriveDate: toLocalDate(values.arriveDate),
      arriveTime: values.arriveTime || null,
      price: moneyFromField(values.price),
      status: values.status,
      // Pas de référence : le service garde celle déjà enregistrée (ADR 0016).
      notes: values.notes,
    };
    try {
      if (target.transfer) await service.update(trip, target.transfer, input);
      else await service.create(trip, input);
      close();
    } catch {
      setSaveError(true);
    }
  });

  // `useWatch` s'abonne au seul champ prix pour l'aperçu du montant en direct.
  const price = useWatch({ control, name: 'price' });
  const routeLabel = target ? t.transfers.route(target.from.name, target.to.name) : '';
  const dateError = errors.departDate?.message ?? errors.arriveDate?.message;

  return (
    <>
      <Sheet
        open={target !== null && !confirmDelete}
        onClose={close}
        title={target?.transfer ? t.transfers.editTitle : t.transfers.addTitle}
        footer={
          <>
            <Button variant="quiet" onClick={close}>
              {t.common.cancel}
            </Button>
            <Button type="submit" form={formId} disabled={isSubmitting}>
              {t.common.save}
            </Button>
          </>
        }
      >
        <form
          id={formId}
          noValidate
          onSubmit={(event) => void onSubmit(event)}
          className="flex flex-col gap-6"
        >
          <p className="m-0 text-lg leading-snug font-semibold">{routeLabel}</p>
          <SegmentedField
            label={t.transfers.modeLabel}
            options={TRANSFER_MODE_OPTIONS}
            columns={4}
            {...register('mode')}
          />

          <div className="flex flex-col gap-4">
            <DateTimeGroup legend={t.transfers.departGroup}>
              <DateField
                label={t.transfers.departDateLabel}
                hideLabel
                min={trip.startDate}
                max={trip.endDate}
                error={errors.departDate?.message}
                externalErrorId={datesErrorId}
                value={departDate.field.value}
                onChange={departDate.field.onChange}
                panelClassName="col-span-full row-start-2"
              />
              <TimeField
                label={t.transfers.departTimeLabel}
                hideLabel
                clearable
                value={departTime.field.value}
                onChange={departTime.field.onChange}
                panelClassName="col-span-full row-start-2"
              />
            </DateTimeGroup>
            <DateTimeGroup legend={t.transfers.arriveGroup}>
              <DateField
                label={t.transfers.arriveDateLabel}
                hideLabel
                min={trip.startDate}
                max={trip.endDate}
                // On n'arrive pas avant d'être parti : les jours d'avant sont grisés.
                isPickable={(day) => !departDate.field.value || day >= departDate.field.value}
                defaultFocus={
                  isLocalDate(departDate.field.value) ? departDate.field.value : undefined
                }
                error={errors.arriveDate?.message}
                externalErrorId={datesErrorId}
                value={arriveDate.field.value}
                onChange={arriveDate.field.onChange}
                panelClassName="col-span-full row-start-2"
              />
              <TimeField
                label={t.transfers.arriveTimeLabel}
                hideLabel
                clearable
                value={arriveTime.field.value}
                onChange={arriveTime.field.onChange}
                panelClassName="col-span-full row-start-2"
              />
            </DateTimeGroup>
            {dateError ? (
              <FieldGroupError
                id={datesErrorId}
                messages={[errors.departDate?.message, errors.arriveDate?.message]}
              />
            ) : (
              <p className="text-muted m-0 text-[13px]">{t.transfers.timesHint}</p>
            )}
          </div>

          <SegmentedField
            label={t.booking.label}
            options={BOOKING_STATUS_OPTIONS}
            {...register('status')}
          />
          <AmountField
            label={t.transfers.priceLabel}
            labelAside={t.common.optional}
            error={errors.price?.text?.message}
            text={price.text}
            currency={price.currency}
            textInput={register('price.text')}
            currencyInput={register('price.currency')}
          />
          <TextField
            label={t.transfers.notesLabel}
            labelAside={t.common.optional}
            placeholder={t.transfers.notesPlaceholder}
            autoComplete="off"
            error={errors.notes?.message}
            {...register('notes')}
          />
          {saveError && (
            <p role="alert" className="text-laque-deep m-0 text-[15px] font-medium">
              {t.validation.saveFailed}
            </p>
          )}
          {target?.transfer && (
            <Button
              variant="quiet"
              onClick={() => setConfirmDelete(true)}
              className="-ml-4 self-start"
            >
              <Trash2 className="size-5" strokeWidth={1.9} aria-hidden="true" />
              {t.transfers.delete}
            </Button>
          )}
        </form>
      </Sheet>

      {target?.transfer && (
        <ConfirmSheet
          open={confirmDelete}
          onClose={() => {
            setConfirmDelete(false);
            close();
          }}
          title={t.transfers.deleteTitle}
          message={t.transfers.deleteMessage(routeLabel)}
          confirmLabel={t.transfers.delete}
          onConfirm={() => service.remove(target.transfer!)}
        />
      )}
    </>
  );
}

/**
 * Une date et une heure côte à côte sous un seul intitulé (« Départ »). La date prend la place
 * restante, l'heure une largeur fixe ; les sélecteurs s'ouvrent sous les deux (`row-start-2`).
 */
function DateTimeGroup({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="m-0 flex min-w-0 flex-col border-0 p-0">
      <legend className={`${LABEL_CLASS} mb-2 p-0`}>{legend}</legend>
      <div className="grid grid-cols-[minmax(0,1fr)_8.5rem] gap-3">{children}</div>
    </fieldset>
  );
}
