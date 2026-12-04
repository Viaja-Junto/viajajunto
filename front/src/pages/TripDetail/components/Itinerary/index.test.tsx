import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Itinerary from '@/pages/TripDetail/components/Itinerary';
import type { Trip } from '@/services/trips/types';
import {
  buildDestination,
  buildTrip,
  buildTripDestination,
  buildTripDestinationPage,
} from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';

const DESTINATIONS = [
  buildDestination({ id: 'poa', name: 'Porto Alegre' }),
  buildDestination({ id: 'gramado', name: 'Gramado' }),
  buildDestination({ id: 'canela', name: 'Canela' }),
];

const STOPS = [
  buildTripDestination({ id: 'stop-1', destinationCatalogId: 'poa', order: 0 }),
  buildTripDestination({
    id: 'stop-2',
    destinationCatalogId: 'gramado',
    arrival: '2026-12-15T00:00:00.000Z',
    departure: '2026-12-18T00:00:00.000Z',
    description: 'Hotel no centro.',
    order: 1,
  }),
  // Sem datas: duas paradas não dividem o mesmo dia.
  buildTripDestination({
    id: 'stop-3',
    destinationCatalogId: 'canela',
    arrival: null,
    departure: null,
    order: 2,
  }),
];

function useApi() {
  const state = { stops: STOPS };
  server.use(
    http.get(apiUrl('/trip-destinations'), () =>
      HttpResponse.json(buildTripDestinationPage(state.stops))
    ),
    http.get(apiUrl('/destination-catalog/:id'), ({ params }) =>
      HttpResponse.json(DESTINATIONS.find((item) => item.id === params.id))
    )
  );
  return state;
}

function renderItinerary(trip: Trip = buildTrip()) {
  return renderWithProviders(<Itinerary trip={trip} />);
}

async function openMenu(name: string) {
  await userEvent.click(await screen.findByRole('button', { name: `Ações de ${name}` }));
}

function stopNames() {
  return screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
}

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 3), toFake: ['Date'] });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Itinerary: editar e reordenar', () => {
  it('não mostra o menu da parada para quem só vê', async () => {
    useApi();
    renderItinerary(buildTrip({ role: 'VIEWER' }));

    expect(await screen.findByRole('heading', { name: 'Gramado' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Ações de/ })).not.toBeInTheDocument();
  });

  it('a primeira parada não sobe e a última não desce', async () => {
    useApi();
    renderItinerary();

    await openMenu('Porto Alegre');
    expect(screen.queryByRole('button', { name: 'Subir no roteiro' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Descer no roteiro' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');

    await openMenu('Canela');
    expect(screen.getByRole('button', { name: 'Subir no roteiro' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Descer no roteiro' })).not.toBeInTheDocument();
  });

  it('sobe a parada mandando a ordem nova de todas', async () => {
    const api = useApi();
    let body: unknown = null;
    server.use(
      http.put(apiUrl('/trips/:id/destinations/order'), async ({ request }) => {
        body = await request.json();
        api.stops = [STOPS[0], STOPS[2], STOPS[1]].flatMap((stop) => (stop ? [stop] : []));
        return HttpResponse.json(api.stops);
      })
    );
    renderItinerary();

    await openMenu('Canela');
    await userEvent.click(screen.getByRole('button', { name: 'Subir no roteiro' }));

    await waitFor(() => expect(stopNames()).toEqual(['Porto Alegre', 'Canela', 'Gramado']));
    expect(body).toEqual({ destinationIds: ['stop-1', 'stop-3', 'stop-2'] });
  });

  it('avisa quando não dá para mudar a ordem', async () => {
    useApi();
    server.use(
      http.put(
        apiUrl('/trips/:id/destinations/order'),
        () => new HttpResponse(null, { status: 403 })
      )
    );
    renderItinerary();

    await openMenu('Porto Alegre');
    await userEvent.click(screen.getByRole('button', { name: 'Descer no roteiro' }));

    expect(await screen.findByText(/Não deu para mudar a ordem/)).toBeInTheDocument();
  });

  it('edita as datas e a anotação; anotação vazia vira null', async () => {
    useApi();
    let body: unknown = null;
    server.use(
      http.patch(apiUrl('/trip-destinations/:id'), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(STOPS[1]);
      })
    );
    renderItinerary();

    await openMenu('Gramado');
    await userEvent.click(screen.getByRole('button', { name: 'Editar parada' }));
    const dialog = screen.getByRole('dialog', { name: 'Editar Gramado' });
    const notes = within(dialog).getByRole('textbox', { name: 'Anotações' });
    expect(notes).toHaveValue('Hotel no centro.');

    await userEvent.clear(notes);
    await userEvent.click(within(dialog).getByRole('button', { name: 'Salvar' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(body).toEqual({ arrival: '2026-12-15', departure: '2026-12-18', description: null });
  });

  it('mostra o erro ao editar a parada', async () => {
    useApi();
    server.use(
      http.patch(apiUrl('/trip-destinations/:id'), () => new HttpResponse(null, { status: 500 }))
    );
    renderItinerary();

    await openMenu('Porto Alegre');
    await userEvent.click(screen.getByRole('button', { name: 'Editar parada' }));
    const dialog = screen.getByRole('dialog', { name: 'Editar Porto Alegre' });
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Anotações' }), 'Orla');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Salvar' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(/servidor teve um problema/);
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
