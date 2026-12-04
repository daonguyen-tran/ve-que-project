import { zodResolver } from '@hookform/resolvers/zod';
import { Trash2 } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { useController, useForm, useWatch } from 'react-hook-form';
import {
  accommodationAddress,
  type Accommodation,
  type AccommodationSuggestion,
  type Stop,
} from '@ve-que/domain';
import type { OnlineAccommodationSearch } from '@/infrastructure/geocoding/photon-accommodation-search';
import { t } from '@/shared/i18n';
import { moneyFromField, moneyToField } from '@/shared/lib/money-field';
import { Button } from '@/shared/ui/Button';
import { ConfirmSheet } from '@/shared/ui/ConfirmSheet';
import { AmountField } from '@/shared/ui/form/AmountField';
import { TextField } from '@/shared/ui/form/fields';
import { SegmentedField } from '@/shared/ui/form/SegmentedField';
import { Sheet } from '@/shared/ui/Sheet';
import { useAccommodationService } from '../hooks/use-itinerary';
import { accommodationFormSchema, type AccommodationFormValues } from '../itinerary-forms';
import { BOOKING_STATUS_OPTIONS } from '../transfer-style';
import { AccommodationNameField } from './AccommodationNameField';

export type AccommodationSheetTarget =
  { mode: 'create' } | { mode: 'edit'; accommodation: Accommodation };

function initialValues(target: AccommodationSheetTarget | null): AccommodationFormValues {
  const accommodation = target?.mode === 'edit' ? target.accommodation : undefined;
  return {
    name: accommodation?.name ?? '',
    address: accommodation ? accommodationAddress(accommodation) : '',
    status: accommodation?.status ?? 'considered',
    // Les hébergements se paient en général sur place, en đồng : c'est la devise par défaut.
    price: moneyToField(accommodation?.price ?? null, 'VND'),
  };
}

/**
 * Ajout et modification d'un hébergement d'une étape (F-2.2), réduit à l'essentiel
 * (ADR 0013) : ce qui l'identifie (nom, adresse), puis ce qu'on décide (statut, prix).
 *
 * Le nom propose les hébergements trouvés en ligne près de l'étape (ADR 0012) ; en choisir un
 * remplit le nom et l'adresse, juste en dessous : on voit tout de suite ce qui a été rempli.
 */
export function AccommodationSheet({
  stop,
  target,
  onClose,
  online,
}: {
  stop: Stop;
  target: AccommodationSheetTarget | null;
  onClose: () => void;
  /** Recherche d'hébergements en ligne (remplaçable dans les tests). */
  online?: OnlineAccommodationSearch;
}) {
  const service = useAccommodationService();
  const formId = useId();
  const [saveError, setSaveError] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  // Annonce pour les lecteurs d'écran quand une suggestion remplit le formulaire, mémorisée
  // avec le panneau ouvert à ce moment-là : en rouvrir un autre l'oublie, sans effet à synchroniser.
  const [picked, setPicked] = useState<{ target: AccommodationSheetTarget; text: string } | null>(
    null,
  );
  const announcement = picked && picked.target === target ? picked.text : '';
  const editing = target?.mode === 'edit' ? target.accommodation : undefined;

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AccommodationFormValues>({
    resolver: zodResolver(accommodationFormSchema),
    defaultValues: initialValues(null),
  });
  const name = useController({ control, name: 'name' });
  // `useWatch` s'abonne au seul champ prix pour l'aperçu du montant en direct.
  const price = useWatch({ control, name: 'price' });

  useEffect(() => {
    if (target) reset(initialValues(target));
  }, [target, reset]);

  /**
   * Choisir une suggestion remplit le nom et, si elle en a une, l'adresse. Une adresse déjà
   * saisie n'est remplacée que par une autre adresse.
   */
  const applySuggestion = (suggestion: AccommodationSuggestion) => {
    if (!target) return;
    name.field.onChange(suggestion.name);
    if (suggestion.address) {
      setValue('address', suggestion.address, { shouldDirty: true, shouldValidate: true });
    }
    setPicked({
      target,
      text: t.accommodations.suggestions.picked(suggestion.name, Boolean(suggestion.address)),
    });
  };

  const close = () => {
    setSaveError(false);
    onClose();
  };

  const onSubmit = handleSubmit(async (values) => {
    setSaveError(false);
    // Référence, lien et position ne sont pas envoyés : le service garde leur valeur.
    const input = {
      name: values.name,
      address: values.address,
      status: values.status,
      price: moneyFromField(values.price),
    };
    try {
      if (editing) await service.update(editing, input);
      else await service.create(stop, input);
      close();
    } catch {
      setSaveError(true);
    }
  });

  return (
    <>
      <Sheet
        open={target !== null && !confirmDelete}
        onClose={close}
        title={editing ? t.accommodations.editTitle : t.accommodations.addTitle}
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
          className="flex flex-col gap-5"
        >
          {/* Ce qui identifie l'hébergement : le nom, et l'adresse qu'on montrera sur place. */}
          <AccommodationNameField
            label={t.accommodations.nameLabel}
            placeholder={t.accommodations.namePlaceholder}
            error={errors.name?.message}
            value={name.field.value}
            onChange={name.field.onChange}
            onBlur={name.field.onBlur}
            onPick={applySuggestion}
            near={stop.place.location}
            online={online}
          />
          <TextField
            label={t.accommodations.addressLabel}
            labelAside={t.common.optional}
            placeholder={t.accommodations.addressPlaceholder}
            hint={t.accommodations.addressHint}
            lang="vi"
            autoComplete="off"
            enterKeyHint="next"
            error={errors.address?.message}
            {...register('address')}
          />
          <p role="status" className="sr-only">
            {announcement}
          </p>

          {/* Ce qu'on décide : le statut, puis le prix. */}
          <SegmentedField
            label={t.booking.label}
            options={BOOKING_STATUS_OPTIONS}
            {...register('status')}
          />
          <AmountField
            label={t.accommodations.priceLabel}
            labelAside={t.common.optional}
            error={errors.price?.text?.message}
            text={price.text}
            currency={price.currency}
            textInput={register('price.text')}
            currencyInput={register('price.currency')}
          />

          {saveError && (
            <p role="alert" className="text-laque-deep m-0 text-[15px] font-medium">
              {t.validation.saveFailed}
            </p>
          )}
          {editing && (
            <Button
              variant="quiet"
              onClick={() => setConfirmDelete(true)}
              className="-ml-4 self-start"
            >
              <Trash2 className="size-5" strokeWidth={1.9} aria-hidden="true" />
              {t.accommodations.delete}
            </Button>
          )}
        </form>
      </Sheet>

      {editing && (
        <ConfirmSheet
          open={confirmDelete}
          onClose={() => {
            setConfirmDelete(false);
            close();
          }}
          title={t.accommodations.deleteTitle}
          message={t.accommodations.deleteMessage(editing.name)}
          confirmLabel={t.accommodations.delete}
          onConfirm={() => service.remove(editing)}
        />
      )}
    </>
  );
}
