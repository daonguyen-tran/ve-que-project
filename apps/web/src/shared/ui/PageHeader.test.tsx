import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { PageHeader } from './PageHeader';

/*
 * Ces tests utilisent le vrai historique du navigateur (jsdom) et non un routeur en mémoire :
 * le retour s'appuie sur `history.state.idx`, que seul le routeur « navigateur » renseigne.
 */

type AppRouter = ReturnType<typeof createBrowserRouter>;
let router: AppRouter | undefined;

afterEach(() => {
  router?.dispose();
  router = undefined;
});

/** Trois écrans : le planning, une journée, une fiche d'étape (parent : le planning). */
function setup(startAt: string) {
  // Une session neuve : l'entrée de départ n'a pas d'écran précédent.
  window.history.replaceState(null, '', startAt);
  router = createBrowserRouter([
    { path: '/planning', element: <h1>Planning</h1> },
    { path: '/planning/jours/:date', element: <h1>Journée</h1> },
    {
      path: '/planning/etapes/:id',
      element: <PageHeader title="Hội An" backFallback="/planning" />,
    },
  ]);
  render(<RouterProvider router={router} />);
  return router;
}

const back = () => screen.getByRole('link', { name: 'Page précédente' });

describe('PageHeader — flèche de retour', () => {
  it('revient à l’écran précédent, pas à l’écran parent', async () => {
    const r = setup('/planning');
    await act(() => r.navigate('/planning/jours/2027-07-05'));
    await act(() => r.navigate('/planning/etapes/hoi-an'));

    fireEvent.click(back());
    await waitFor(() => expect(r.state.location.pathname).toBe('/planning/jours/2027-07-05'));
    expect(screen.getByRole('heading', { name: 'Journée' })).toBeTruthy();
  });

  it('sans écran précédent (lien direct), mène à l’écran parent en remplaçant l’entrée', async () => {
    const r = setup('/planning/etapes/hoi-an');

    fireEvent.click(back());
    await waitFor(() => expect(r.state.location.pathname).toBe('/planning'));
    expect(r.state.historyAction).toBe('REPLACE');
  });

  it('un remplacement sur la première entrée ne crée pas d’écran précédent', async () => {
    const r = setup('/planning/jours/2027-07-04');
    // Ex. : flèche « jour suivant », qui remplace l'écran au lieu d'en empiler un.
    await act(() => r.navigate('/planning/etapes/hoi-an', { replace: true }));

    fireEvent.click(back());
    // `navigate(-1)` aurait quitté l'appli : on va à l'écran parent.
    await waitFor(() => expect(r.state.location.pathname).toBe('/planning'));
  });

  it('garde un vrai lien vers l’écran parent (nouvel onglet, Ctrl + clic)', () => {
    setup('/planning/etapes/hoi-an');
    expect(back().getAttribute('href')).toBe('/planning');
  });
});
