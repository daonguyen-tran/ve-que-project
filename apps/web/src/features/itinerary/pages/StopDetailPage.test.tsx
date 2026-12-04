import 'fake-indexeddb/auto';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { Money, toLocalDate as d } from '@ve-que/domain';
import { RepositoriesProvider } from '@/app/providers/RepositoriesProvider';
import { TripService } from '@/features/trips/services/trip-service';
import { VeQueDatabase } from '@/infrastructure/db/database';
import { createRepositories } from '@/infrastructure/repositories';
import { AccommodationService } from '../services/accommodation-service';
import { StopService } from '../services/stop-service';
import { StopDetailPage } from './StopDetailPage';

let db: VeQueDatabase | undefined;
afterEach(async () => {
  await db?.delete();
});

async function setup() {
  db = new VeQueDatabase(`test-${crypto.randomUUID()}`);
  const repositories = createRepositories(db);
  const trip = await new TripService(repositories).createTrip({
    name: 'Vietnam 2027',
    startDate: d('2027-07-01'),
    endDate: d('2027-07-21'),
    ownerName: 'Dao',
  });
  const stop = await new StopService(repositories).createStop(trip, {
    name: 'Hội An',
    kind: 'city',
    arrivalDate: d('2027-07-04'),
    departureDate: d('2027-07-08'),
    notes: '',
  });
  const accommodations = new AccommodationService(repositories);
  await accommodations.create(stop, {
    name: 'Little Riverside',
    status: 'cancelled',
    price: Money.of(1_800_000, 'VND'),
    address: '',
  });
  await accommodations.create(stop, {
    name: 'Hoi An Odyssey',
    status: 'considered',
    price: Money.of(3_200_000, 'VND'),
    address: 'Lương Như Bích, Hội An',
  });
  await accommodations.create(stop, {
    name: 'The Corner',
    status: 'booked',
    price: Money.of(2_400_000, 'VND'),
    address: '20 Nguyễn Phúc Tần, Hội An',
    bookingRef: 'HB-48213',
    url: 'https://example.com/the-corner',
  });

  render(
    <RepositoriesProvider repositories={repositories}>
      <MemoryRouter initialEntries={[`/planning/etapes/${stop.id}`]}>
        <Routes>
          <Route path="/planning/etapes/:stopId" element={<StopDetailPage />} />
        </Routes>
      </MemoryRouter>
    </RepositoriesProvider>,
  );
}

describe('StopDetailPage — hébergements', () => {
  it('met le réservé en tête et les annulés en dernier', async () => {
    await setup();
    await screen.findByRole('button', { name: 'Modifier The Corner' });
    const rows = screen.getAllByRole('button', {
      name: /^Modifier (The Corner|Hoi An Odyssey|Little Riverside)$/,
    });
    expect(rows.map((row) => row.getAttribute('aria-label'))).toEqual([
      'Modifier The Corner',
      'Modifier Hoi An Odyssey',
      'Modifier Little Riverside',
    ]);
  });

  it('montre le nom, l’adresse, le statut et le prix, sans référence ni lien', async () => {
    await setup();
    const booked = await screen.findByRole('button', { name: 'Modifier The Corner' });
    expect(within(booked).getByText('20 Nguyễn Phúc Tần, Hội An')).toBeTruthy();
    expect(within(booked).getByText('Réservé')).toBeTruthy();
    expect(within(booked).getByLabelText('2 400 000 ₫')).toBeTruthy();
    expect(screen.queryByText(/HB-48213/)).toBeNull();
    expect(screen.queryByRole('link', { name: 'Ouvrir le lien' })).toBeNull();
  });

  it('n’affiche plus le prix d’un hébergement annulé', async () => {
    await setup();
    const cancelled = await screen.findByRole('button', { name: 'Modifier Little Riverside' });
    expect(within(cancelled).getByText('Annulé')).toBeTruthy();
    expect(within(cancelled).queryByLabelText(/₫/)).toBeNull();
  });
});
