import 'fake-indexeddb/auto';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { toLocalDate as d } from '@ve-que/domain';
import { RepositoriesProvider } from '@/app/providers/RepositoriesProvider';
import { StopService } from '@/features/itinerary/services/stop-service';
import { TripService } from '@/features/trips/services/trip-service';
import { VeQueDatabase } from '@/infrastructure/db/database';
import { createRepositories } from '@/infrastructure/repositories';
import { PlannedItemService } from '../services/planned-item-service';
import { StopProgram } from './StopProgram';

let db: VeQueDatabase | undefined;
afterEach(async () => {
  await db?.delete();
});

/** Le 4 décembre 2026 : bien avant le voyage, aucun jour n'est « aujourd'hui ». */
const BEFORE_TRIP = new Date('2026-12-04T10:00:00Z');

async function setup(kind: 'city' | 'village' = 'city', now: Date = BEFORE_TRIP) {
  db = new VeQueDatabase(`test-${crypto.randomUUID()}`);
  const repositories = createRepositories(db);
  const trip = await new TripService(repositories).createTrip({
    name: 'Vietnam 2027',
    startDate: d('2027-07-01'),
    endDate: d('2027-07-21'),
    ownerName: 'Dao',
  });
  const stop = await new StopService(repositories).createStop(trip, {
    name: 'Hoi An',
    kind,
    notes: '',
    arrivalDate: d('2027-07-11'),
    departureDate: d('2027-07-14'),
  });
  render(
    <RepositoriesProvider repositories={repositories}>
      <MemoryRouter>
        <StopProgram trip={trip} stop={stop} now={now} />
      </MemoryRouter>
    </RepositoriesProvider>,
  );
  return { repositories, trip };
}

const day = (name: string) => screen.getByRole('article', { name });
/** Ligne d'un jour, qui le déplie ou le replie. */
const header = (name: string) => within(day(name)).getAllByRole('button')[0]!;
const expand = (name: string) => fireEvent.click(header(name));

const COOKING = {
  date: d('2027-07-12'),
  kind: 'activity' as const,
  title: 'Cours de cuisine',
  time: null,
  address: '',
  vietnameseAddress: '',
  durationMinutes: null,
  estimatedCost: null,
  status: 'planned' as const,
  notes: '',
};

describe('StopProgram', () => {
  it('montre chaque jour replié, avec ce qui y est prévu en un mot', async () => {
    const { repositories, trip } = await setup();
    await new PlannedItemService(repositories).create(trip, COOKING);

    expect(await screen.findByText('1 prévu')).toBeTruthy();
    expect(screen.getAllByRole('article')).toHaveLength(4);
    expect(within(day('Dimanche 11 juillet')).getByText('Arrivée')).toBeTruthy();
    expect(within(day('Mercredi 14 juillet')).getByText('Départ')).toBeTruthy();
    expect(within(day('Mardi 13 juillet')).getByText('À prévoir')).toBeTruthy();
    // Replié : les activités ne sont pas affichées, ni l'ajout.
    expect(screen.queryByText('Cours de cuisine')).toBeNull();
    expect(screen.queryByRole('button', { name: /^Ajouter une activité/ })).toBeNull();
    expect(header('Lundi 12 juillet').getAttribute('aria-expanded')).toBe('false');
  });

  it('se déplie d’un geste pour montrer les activités, puis se replie', async () => {
    const { repositories, trip } = await setup();
    await new PlannedItemService(repositories).create(trip, COOKING);
    await screen.findByText('1 prévu');

    expand('Lundi 12 juillet');
    expect(header('Lundi 12 juillet').getAttribute('aria-expanded')).toBe('true');
    expect(within(day('Lundi 12 juillet')).getByText('Cours de cuisine')).toBeTruthy();
    // Le lien vers la journée est dans le pied du jour déplié.
    expect(
      within(day('Lundi 12 juillet'))
        .getByRole('link', { name: 'Voir la journée du lundi 12 juillet' })
        .getAttribute('href'),
    ).toBe('/planning/jours/2027-07-12');
    // Les autres jours restent repliés.
    expect(header('Mardi 13 juillet').getAttribute('aria-expanded')).toBe('false');

    expand('Lundi 12 juillet');
    expect(header('Lundi 12 juillet').getAttribute('aria-expanded')).toBe('false');
    // Pendant qu'il se replie, le contenu est encore affiché mais déjà inerte…
    const panel = document.getElementById(
      header('Lundi 12 juillet').getAttribute('aria-controls')!,
    );
    expect(panel?.getAttribute('data-state')).toBe('closed');
    expect(panel?.hasAttribute('inert')).toBe(true);
    // … puis il disparaît à la fin de l'animation.
    await waitFor(() => expect(screen.queryByText('Cours de cuisine')).toBeNull());
  });

  it('déplie d’office le jour qui est aujourd’hui', async () => {
    await setup('city', new Date('2027-07-13T03:00:00Z'));
    await screen.findAllByRole('article');
    expect(header('Mardi 13 juillet').getAttribute('aria-expanded')).toBe('true');
    expect(day('Mardi 13 juillet').getAttribute('aria-current')).toBe('date');
    expect(within(day('Mardi 13 juillet')).getByText('Rien de prévu ce jour-là.')).toBeTruthy();
    expect(header('Lundi 12 juillet').getAttribute('aria-expanded')).toBe('false');

    // On peut quand même le replier.
    expand('Mardi 13 juillet');
    expect(header('Mardi 13 juillet').getAttribute('aria-expanded')).toBe('false');
  });

  it('ajoute une activité sur le jour choisi', async () => {
    const { repositories, trip } = await setup();
    await new PlannedItemService(repositories).create(trip, COOKING);
    await screen.findByText('1 prévu');

    expand('Lundi 12 juillet');
    fireEvent.click(
      await screen.findByRole('button', { name: 'Ajouter une activité le lundi 12 juillet' }),
    );
    const dialog = await screen.findByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText('Titre'), {
      target: { value: 'Plage An Bàng' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Enregistrer' }));

    await waitFor(async () => {
      const items = await repositories.plannedItems.listByTrip(trip.id);
      expect(items.find((item) => item.title === 'Plage An Bàng')).toMatchObject({
        date: '2027-07-12',
        time: null,
        kind: 'activity',
      });
    });
  });

  it('propose « En famille » au village', async () => {
    const { repositories, trip } = await setup('village');
    await screen.findAllByRole('article');
    expand('Mardi 13 juillet');
    fireEvent.click(
      await screen.findByRole('button', { name: 'Ajouter une activité le mardi 13 juillet' }),
    );
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Enregistrer' }));

    await waitFor(async () => {
      const items = await repositories.plannedItems.listByTrip(trip.id);
      expect(items.map((item) => [item.date, item.kind])).toEqual([['2027-07-13', 'family']]);
    });
  });
});
