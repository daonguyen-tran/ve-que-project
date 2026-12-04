import {
  accommodationSchema,
  createEntity,
  updateEntity,
  type Accommodation,
  type BookingStatus,
  type GeoPoint,
  type Money,
  type Stop,
} from '@ve-que/domain';
import type { Repositories } from '@/infrastructure/repositories';

/**
 * Ce que l'on saisit pour un hébergement.
 *
 * Le formulaire ne montre plus que le nom, l'adresse, le statut et le prix (ADR 0013). Les
 * autres champs restent dans le modèle, pour ne rien perdre des hébergements déjà saisis et
 * pour les réintroduire plus tard : laissés de côté (`undefined`), ils gardent leur valeur
 * enregistrée.
 */
export interface AccommodationInput {
  name: string;
  status: BookingStatus;
  /** Prix total du séjour, dans sa devise ; `null` si inconnu. */
  price: Money | null;
  /** L'adresse, en vietnamien, telle qu'écrite sur place : il n'y en a plus qu'une. */
  address: string;
  bookingRef?: string;
  url?: string | null;
  /** Position GPS (M4). `undefined` : on garde celle déjà enregistrée ; `null` : on l'efface. */
  location?: GeoPoint | null;
}

/** Cas d'usage des hébergements d'une étape (F-2.2). */
export class AccommodationService {
  constructor(
    private readonly repositories: Repositories,
    private readonly clock: () => Date = () => new Date(),
  ) {}

  async create(stop: Stop, input: AccommodationInput): Promise<Accommodation> {
    const accommodation = accommodationSchema.parse(
      createEntity<Accommodation>(
        {
          tripId: stop.tripId,
          stopId: stop.id,
          ...this.fields(input, { bookingRef: '', url: null }),
          place: this.place(input, input.location ?? null),
        },
        this.clock(),
      ),
    );
    await this.repositories.accommodations.save(accommodation);
    return accommodation;
  }

  async update(accommodation: Accommodation, input: AccommodationInput): Promise<Accommodation> {
    const updated = accommodationSchema.parse(
      updateEntity(
        accommodation,
        {
          ...this.fields(input, accommodation),
          place: this.place(
            input,
            input.location === undefined ? accommodation.place.location : input.location,
          ),
        },
        this.clock(),
      ),
    );
    await this.repositories.accommodations.save(updated);
    return updated;
  }

  async remove(accommodation: Accommodation): Promise<void> {
    await this.repositories.accommodations.remove(accommodation.id);
  }

  /** `current` : les valeurs gardées pour les champs que l'écran ne montre pas. */
  private fields(input: AccommodationInput, current: Pick<Accommodation, 'bookingRef' | 'url'>) {
    return {
      name: input.name.trim(),
      status: input.status,
      price: input.price,
      bookingRef: input.bookingRef?.trim() ?? current.bookingRef,
      url: input.url === undefined ? current.url : input.url?.trim() || null,
    };
  }

  /**
   * L'adresse saisie devient la seule adresse : `vietnamese` est vidé, ce qui achève de
   * convertir un hébergement saisi avant l'ADR 0013 (le formulaire lui a proposé son adresse
   * vietnamienne, voir `accommodationAddress`).
   */
  private place(input: AccommodationInput, location: Accommodation['place']['location']) {
    return { address: input.address.trim(), vietnamese: '', location };
  }
}
