import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Money, toLocalDate as d, type Stop, type Trip } from '@ve-que/domain';
import { TripService } from '@/features/trips/services/trip-service';
import { VeQueDatabase } from '@/infrastructure/db/database';
import { createRepositories, type Repositories } from '@/infrastructure/repositories';
import { AccommodationService } from './accommodation-service';
import { StopService } from './stop-service';
import { TransferError, TransferService, type TransferInput } from './transfer-service';

describe('hébergements et trajets', () => {
  let db: VeQueDatabase;
  let repositories: Repositories;
  let trip: Trip;
  let hoiAn: Stop;
  let hue: Stop;

  beforeEach(async () => {
    db = new VeQueDatabase(`test-${crypto.randomUUID()}`);
    repositories = createRepositories(db);
    trip = await new TripService(repositories).createTrip({
      name: 'Vietnam 2027',
      startDate: d('2027-07-01'),
      endDate: d('2027-07-21'),
      ownerName: 'Dao',
    });
    const stops = new StopService(repositories);
    const base = { kind: 'city' as const, notes: '' };
    hoiAn = await stops.createStop(trip, {
      ...base,
      name: 'Hoi An',
      arrivalDate: d('2027-07-04'),
      departureDate: d('2027-07-08'),
    });
    hue = await stops.createStop(trip, {
      ...base,
      name: 'Hue',
      arrivalDate: d('2027-07-08'),
      departureDate: d('2027-07-10'),
    });
  });

  afterEach(async () => {
    await db.delete();
  });

  it('enregistre un hébergement avec son prix en đồng et son adresse', async () => {
    const accommodation = await new AccommodationService(repositories).create(hoiAn, {
      name: 'Hội An Garden Homestay',
      status: 'booked',
      price: Money.of(2_400_000, 'VND'),
      address: ' 20 Nguyễn Phúc Tần, Hội An ',
    });
    expect(accommodation).toMatchObject({
      stopId: hoiAn.id,
      bookingRef: '',
      url: null,
      place: { address: '20 Nguyễn Phúc Tần, Hội An', vietnamese: '', location: null },
    });
  });

  it('garde ce que l’écran ne montre plus, et convertit l’ancienne adresse vietnamienne', async () => {
    const service = new AccommodationService(repositories);
    // Hébergement saisi avant l'ADR 0013 : référence, lien, position et deux adresses.
    const old = await service.create(hoiAn, {
      name: 'The Corner',
      status: 'considered',
      price: null,
      address: '20 Nguyen Phuc Tan',
      bookingRef: 'HB-48213',
      url: 'https://example.com/the-corner',
      location: { lat: 15.877, lng: 108.326 },
    });
    await repositories.accommodations.save({
      ...old,
      place: { ...old.place, vietnamese: '20 Nguyễn Phúc Tần' },
    });

    // Le formulaire n'envoie plus que le nom, le statut, le prix et l'adresse (vietnamienne).
    const updated = await service.update((await repositories.accommodations.getById(old.id))!, {
      name: 'The Corner',
      status: 'booked',
      price: null,
      address: '20 Nguyễn Phúc Tần',
    });
    expect(updated).toMatchObject({
      status: 'booked',
      bookingRef: 'HB-48213',
      url: 'https://example.com/the-corner',
      place: {
        address: '20 Nguyễn Phúc Tần',
        vietnamese: '',
        location: { lat: 15.877, lng: 108.326 },
      },
    });
  });

  const transfer = (overrides: Partial<TransferInput> = {}): TransferInput => ({
    fromStopId: hoiAn.id,
    toStopId: hue.id,
    mode: 'car',
    departDate: d('2027-07-08'),
    departTime: '09:00',
    arriveDate: d('2027-07-08'),
    arriveTime: '12:30',
    price: null,
    status: 'considered',
    bookingRef: '',
    notes: '',
    ...overrides,
  });

  it('enregistre un trajet valide', async () => {
    const created = await new TransferService(repositories).create(trip, transfer());
    expect(await repositories.transfers.getById(created.id)).toMatchObject({
      mode: 'car',
      arriveTime: '12:30',
    });
  });

  it('garde la référence de réservation quand le formulaire ne l’envoie plus', async () => {
    const service = new TransferService(repositories);
    const created = await service.create(trip, transfer({ bookingRef: ' VN-1327 ' }));
    expect(created.bookingRef).toBe('VN-1327');

    // Le formulaire n'envoie plus de référence (`bookingRef` absent).
    const updated = await service.update(trip, created, {
      ...transfer({ status: 'booked' }),
      bookingRef: undefined,
    });
    expect(updated).toMatchObject({ status: 'booked', bookingRef: 'VN-1327' });
  });

  it('refuse un trajet qui arrive avant de partir', async () => {
    await expect(
      new TransferService(repositories).create(trip, transfer({ arriveTime: '08:00' })),
    ).rejects.toBeInstanceOf(TransferError);
    expect(await repositories.transfers.listByTrip(trip.id)).toEqual([]);
  });
});
