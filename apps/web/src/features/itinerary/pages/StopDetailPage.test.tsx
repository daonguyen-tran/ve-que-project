import 'fake-indexeddb/auto';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { Money, toLocalDate as d } from '@ve-que/domain';
import { RepositoriesProvider } from '@/app/providers/RepositoriesProvider';
import { TripService } from '@/features/trips/services/trip-service';
import { VeQueDatabase } from '@/infrastructure/db/database';
import { createRepositories } from '@/infrastructure/repositories';
import { AccommodationService } from '../services/accommodation-service';
import { StopService } from '../services/stop-service';
import { TransferService } from '../services/transfer-service';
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

/** Trois étapes : TP. Hồ Chí Minh → Hội An (en avion, réservé) → Huế (rien de prévu). */
async function setupRoute() {
  db = new VeQueDatabase(`test-${crypto.randomUUID()}`);
  const repositories = createRepositories(db);
  const trip = await new TripService(repositories).createTrip({
    name: 'Vietnam 2027',
    startDate: d('2027-07-01'),
    endDate: d('2027-07-21'),
    ownerName: 'Dao',
  });
  const stops = new StopService(repositories);
  const hcm = await stops.createStop(trip, {
    name: 'TP. Hồ Chí Minh',
    kind: 'city',
    arrivalDate: d('2027-07-01'),
    departureDate: d('2027-07-04'),
    notes: '',
  });
  const hoiAn = await stops.createStop(trip, {
    name: 'Hội An',
    kind: 'city',
    arrivalDate: d('2027-07-04'),
    departureDate: d('2027-07-08'),
    notes: '',
  });
  const hue = await stops.createStop(trip, {
    name: 'Huế',
    kind: 'city',
    arrivalDate: d('2027-07-08'),
    departureDate: d('2027-07-11'),
    notes: '',
  });
  await new TransferService(repositories).create(trip, {
    fromStopId: hcm.id,
    toStopId: hoiAn.id,
    mode: 'flight',
    departDate: d('2027-07-04'),
    departTime: '09:40',
    arriveDate: d('2027-07-04'),
    arriveTime: '11:05',
    price: Money.of(1_850_000, 'VND'),
    status: 'booked',
    bookingRef: 'VN-1327',
    notes: '',
  });
  const show = (stopId: string) =>
    render(
      <RepositoriesProvider repositories={repositories}>
        <MemoryRouter initialEntries={[`/planning/etapes/${stopId}`]}>
          <Routes>
            <Route path="/planning/etapes/:stopId" element={<StopDetailPage />} />
          </Routes>
        </MemoryRouter>
      </RepositoriesProvider>,
    );
  return { hcm, hoiAn, hue, show };
}

const transfers = () => screen.getByRole('region', { name: 'Trajets' });

describe('StopDetailPage — trajets', () => {
  it('montre le trajet comme une ligne à ouvrir : itinéraire, moyen, horaires, statut, prix', async () => {
    const { hoiAn, show } = await setupRoute();
    show(hoiAn.id);
    const row = await screen.findByRole('button', {
      name: 'Modifier le trajet TP. Hồ Chí Minh → Hội An',
    });
    expect(within(row).getByText('TP. Hồ Chí Minh → Hội An')).toBeTruthy();
    expect(within(row).getByText('Avion')).toBeTruthy();
    expect(within(row).getByText('· 09:40 → 11:05')).toBeTruthy();
    expect(within(row).getByText('Réservé')).toBeTruthy();
    expect(within(row).getByLabelText('1 850 000 ₫')).toBeTruthy();
    // Sans trajet prévu vers l'étape suivante : de quoi l'ajouter, pas de long texte.
    expect(
      within(transfers()).getByRole('button', { name: 'Ajouter le trajet vers Huế' }),
    ).toBeTruthy();
    expect(screen.queryByText(/Pour arriver|Pour repartir/)).toBeNull();
  });

  it('première étape : pas de ligne d’arrivée ; dernière : pas de ligne de départ', async () => {
    const { hcm, hue, show } = await setupRoute();
    const { unmount } = show(hcm.id);
    await screen.findByRole('button', { name: 'Modifier le trajet TP. Hồ Chí Minh → Hội An' });
    expect(within(transfers()).getAllByRole('button')).toHaveLength(1);
    expect(screen.queryByText(/Premier jour du voyage/)).toBeNull();
    unmount();

    show(hue.id);
    const add = await screen.findByRole('button', { name: 'Ajouter le trajet depuis Hội An' });
    expect(within(transfers()).getAllByRole('button')).toEqual([add]);
    expect(screen.queryByText(/Dernière étape/)).toBeNull();
  });

  it('le formulaire ne demande plus la référence, et regroupe départ et arrivée', async () => {
    const { hoiAn, show } = await setupRoute();
    show(hoiAn.id);
    fireEvent.click(
      await screen.findByRole('button', { name: 'Modifier le trajet TP. Hồ Chí Minh → Hội An' }),
    );
    const dialog = await screen.findByRole('dialog', { name: 'Modifier le trajet' });
    expect(within(dialog).queryByLabelText(/Référence/)).toBeNull();
    const depart = within(dialog).getByRole('group', { name: 'Départ' });
    expect(within(depart).getByLabelText('Date de départ')).toBeTruthy();
    expect(within(depart).getByLabelText('Heure de départ')).toBeTruthy();
    const arrive = within(dialog).getByRole('group', { name: 'Arrivée' });
    expect(within(arrive).getByLabelText('Date d’arrivée')).toBeTruthy();
    expect(within(arrive).getByLabelText('Heure d’arrivée')).toBeTruthy();
  });
});
