import 'fake-indexeddb/auto';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { toLocalDate as d, type AccommodationSuggestion, type Stop } from '@ve-que/domain';
import { RepositoriesProvider } from '@/app/providers/RepositoriesProvider';
import { TripService } from '@/features/trips/services/trip-service';
import { VeQueDatabase } from '@/infrastructure/db/database';
import type { OnlineAccommodationSearch } from '@/infrastructure/geocoding/photon-accommodation-search';
import { createRepositories, type Repositories } from '@/infrastructure/repositories';
import { StopService } from '../services/stop-service';
import { AccommodationSheet } from './AccommodationSheet';

let db: VeQueDatabase | undefined;
afterEach(async () => {
  vi.useRealTimers();
  setOnline(true);
  await db?.delete();
});

function setOnline(online: boolean) {
  Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => online });
  window.dispatchEvent(new Event(online ? 'online' : 'offline'));
}

const CORNER: AccommodationSuggestion = {
  key: 'online:N1',
  name: 'Homestay The Corner',
  address: '20 Nguyễn Phúc Tần, An Hội, Hội An, Đà Nẵng',
  kind: 'hotel',
};
const NO_ADDRESS: AccommodationSuggestion = {
  key: 'online:N2',
  name: 'Villa Loan',
  address: '',
  kind: 'guest_house',
};

/** Fausse recherche en ligne : toujours les deux mêmes hébergements. */
function fakeSearch(): OnlineAccommodationSearch & { search: ReturnType<typeof vi.fn> } {
  return { search: vi.fn(async () => [CORNER, NO_ADDRESS]) };
}

const HOI_AN = { lat: 15.8801, lng: 108.338 };

async function setup(online = fakeSearch()) {
  db = new VeQueDatabase(`test-${crypto.randomUUID()}`);
  const repositories: Repositories = createRepositories(db);
  const trip = await new TripService(repositories).createTrip({
    name: 'Vietnam 2027',
    startDate: d('2027-07-01'),
    endDate: d('2027-07-21'),
    ownerName: 'Dao',
  });
  const stop: Stop = await new StopService(repositories).createStop(trip, {
    name: 'Hội An',
    kind: 'city',
    arrivalDate: d('2027-07-04'),
    departureDate: d('2027-07-08'),
    notes: '',
    location: HOI_AN,
  });
  render(
    <RepositoriesProvider repositories={repositories}>
      <AccommodationSheet
        stop={stop}
        target={{ mode: 'create' }}
        onClose={() => {}}
        online={online}
      />
    </RepositoriesProvider>,
  );
  return { repositories, trip, online, name: screen.getByRole('combobox', { name: 'Nom' }) };
}

/** Tape un nom puis laisse passer l'attente avant la recherche en ligne. */
async function typeAndWait(input: HTMLElement, value: string) {
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value } });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(350);
  });
}

const listbox = () => screen.getByRole('listbox', { hidden: true });
const field = (label: string) => screen.getByLabelText<HTMLInputElement>(label);

describe('AccommodationSheet — formulaire épuré', () => {
  it('ne demande que le nom, l’adresse juste après, le statut et le prix', async () => {
    await setup();
    // Libellés des champs dans l'ordre du formulaire (les options du statut et de la devise,
    // qui sont aussi des <label>, sont écartées).
    const options = new Set(['Envisagé', 'Réservé', 'Annulé', 'Devise', '₫', '€']);
    const labels = Array.from(document.querySelectorAll('form label, form legend'))
      .map((element) => element.textContent?.replace('facultatif', '').trim())
      .filter((text) => text && !options.has(text));
    expect(labels).toEqual(['Nom', 'Adresse', 'Statut', 'Prix total du séjour']);
    expect(screen.queryByLabelText(/Référence/)).toBeNull();
    expect(screen.queryByLabelText(/Lien/)).toBeNull();
    expect(screen.queryByLabelText(/Position/)).toBeNull();
    expect(screen.queryByLabelText('Adresse en vietnamien')).toBeNull();
  });
});

describe('AccommodationSheet — suggestions du nom', () => {
  it('cherche en ligne près de l’étape, après une pause dans la frappe', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const { name, online } = await setup();
    fireEvent.focus(name);
    fireEvent.change(name, { target: { value: 'home' } });
    expect(screen.getByText('Recherche en ligne…')).toBeTruthy();
    expect(online.search).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(350);
    });
    expect(online.search).toHaveBeenCalledTimes(1);
    expect(online.search).toHaveBeenCalledWith('home', HOI_AN, expect.any(AbortSignal));
    const group = within(listbox()).getByRole('group', { name: 'Trouvés en ligne' });
    expect(within(group).getByRole('option', { name: /Homestay The Corner/ })).toBeTruthy();
    expect(within(group).getByRole('option', { name: /Hôtel · 20 Nguyễn Phúc Tần/ })).toBeTruthy();
  });

  it('ne cherche pas avant 3 lettres', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const { name, online } = await setup();
    await typeAndWait(name, 'ho');
    expect(online.search).not.toHaveBeenCalled();
    expect(name.getAttribute('aria-expanded')).toBe('false');
  });

  it('remplit le nom et l’adresse, mais pas le prix', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const { name } = await setup();
    await typeAndWait(name, 'corner');
    fireEvent.keyDown(name, { key: 'ArrowDown' });
    fireEvent.keyDown(name, { key: 'Enter' });

    expect((name as HTMLInputElement).value).toBe('Homestay The Corner');
    expect(field('Adresse').value).toBe('20 Nguyễn Phúc Tần, An Hội, Hội An, Đà Nẵng');
    expect(field('Prix total du séjour').value).toBe('');
    expect(screen.getByRole('status').textContent).toContain(
      'Homestay The Corner choisi : nom et adresse remplis.',
    );
  });

  it('garde l’adresse déjà saisie quand la suggestion n’en a pas', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const { name } = await setup();
    fireEvent.change(field('Adresse'), { target: { value: '12 Trần Phú' } });
    await typeAndWait(name, 'villa');
    fireEvent.mouseDown(within(listbox()).getByRole('option', { name: /Villa Loan/ }));

    expect((name as HTMLInputElement).value).toBe('Villa Loan');
    expect(field('Adresse').value).toBe('12 Trần Phú');
    expect(screen.getByRole('status').textContent).toContain('Villa Loan choisi : nom rempli.');
  });

  it('enregistre l’hébergement avec le nom et l’adresse choisis', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const { name, repositories, trip } = await setup();
    await typeAndWait(name, 'corner');
    fireEvent.mouseDown(within(listbox()).getByRole('option', { name: /Homestay The Corner/ }));
    vi.useRealTimers();
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

    await waitFor(async () => {
      const [saved] = await repositories.accommodations.listByTrip(trip.id);
      expect(saved?.name).toBe('Homestay The Corner');
      expect(saved?.place.address).toBe('20 Nguyễn Phúc Tần, An Hội, Hội An, Đà Nẵng');
      expect(saved?.place.location).toBeNull();
      expect(saved?.price).toBeNull();
    });
  });

  it('hors ligne, le dit et laisse saisir le nom à la main', async () => {
    setOnline(false);
    const { name, online } = await setup();
    fireEvent.focus(name);
    fireEvent.change(name, { target: { value: 'Nhà nghỉ Bà Tư' } });
    expect(screen.getByText('Hors ligne : saisis le nom à la main.')).toBeTruthy();
    expect(online.search).not.toHaveBeenCalled();
    expect((name as HTMLInputElement).value).toBe('Nhà nghỉ Bà Tư');
  });
});
