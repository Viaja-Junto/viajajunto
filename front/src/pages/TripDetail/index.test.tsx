import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import TripDetail from '@/pages/TripDetail';
import type { Trip } from '@/services/trips/types';
import {
  buildDestination,
  buildPage,
  buildTrip,
  buildTripDestination,
  buildTripDestinationPage,
} from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';
import { startSession } from '@/test/session';

const PORTO_ALEGRE = buildDestination({
  id: 'poa',
  name: 'Porto Alegre',
  latitude: -30.0346,
  longitude: -51.2177,
});
const GRAMADO = buildDestination({ id: 'gramado', latitude: -29.378, longitude: -50.876 });
const CANELA = buildDestination({ id: 'canela', name: 'Canela' });

const STOPS = [
  buildTripDestination({
    id: 'stop-1',
    destinationCatalogId: 'poa',
    description: 'Centro Histórico.',
  }),
  buildTripDestination({
    id: 'stop-2',
    destinationCatalogId: 'gramado',
    arrival: '2026-12-15T00:00:00.000Z',
    departure: '2026-12-18T00:00:00.000Z',
    order: 1,
  }),
];

interface ApiState {
  trip?: Trip;
  stops?: ReturnType<typeof buildTripDestination>[];
  search?: ReturnType<typeof buildDestination>[];
}

function useApi({ trip = buildTrip(), stops = STOPS, search = [CANELA] }: ApiState = {}) {
  const state = { stops };
  server.use(
    http.get(apiUrl('/trips/:id'), () => HttpResponse.json(trip)),
    http.get(apiUrl('/trip-destinations'), () =>
      HttpResponse.json(buildTripDestinationPage(state.stops))
    ),
    http.get(apiUrl('/destination-catalog/:id'), ({ params }) => {
      const destination = [PORTO_ALEGRE, GRAMADO, CANELA].find((item) => item.id === params.id);
      return destination ? HttpResponse.json(destination) : new HttpResponse(null, { status: 404 });
    }),
    http.get(apiUrl('/destination-catalog'), () => HttpResponse.json(buildPage(search, 8)))
  );
  return state;
}

function renderTrip() {
  return renderWithProviders(
    <Routes>
      <Route path="/viagens/:tripId" element={<TripDetail />} />
    </Routes>,
    { route: '/viagens/trip-1' }
  );
}

beforeEach(() => {
  startSession();
  vi.useFakeTimers({ now: new Date(2026, 11, 3), toFake: ['Date'] });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('TripDetail', () => {
  it('mostra o skeleton e depois a viagem com o roteiro e os km', async () => {
    useApi({ trip: buildTrip({ description: 'Capital e serra.' }) });
    renderTrip();

    expect(screen.getByLabelText('Carregando roteiro')).toHaveAttribute('aria-busy', 'true');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Férias no Sul' })
    ).toBeInTheDocument();
    expect(screen.getByText('10–20 dez 2026')).toBeInTheDocument();
    expect(screen.getByText('Planejando, faltam 7 dias')).toBeInTheDocument();
    expect(await screen.findByText('1 pessoa')).toBeInTheDocument();
    expect(screen.getByText('Capital e serra.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar' })).toHaveAttribute('href', '/viagens');

    expect(await screen.findByRole('heading', { name: 'Gramado' })).toBeInTheDocument();
    expect(screen.getByText('Parada 1')).toBeInTheDocument();
    expect(screen.getByText('Parada 2, 80 km em linha reta')).toBeInTheDocument();
    expect(screen.getByText('Brasil, 15–18 dez 2026')).toBeInTheDocument();
    expect(screen.getByText('Centro Histórico.')).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe('Férias no Sul · ViajaJunto'));
  });

  it('o dono vê "Editar viagem"; quem não é dono, não', async () => {
    useApi();
    const { unmount } = renderTrip();
    expect(await screen.findByRole('button', { name: 'Editar viagem' })).toBeInTheDocument();
    unmount();

    useApi({ trip: buildTrip({ role: 'EDITOR' }) });
    renderTrip();
    await screen.findByRole('heading', { level: 1, name: 'Férias no Sul' });
    expect(screen.queryByRole('button', { name: 'Editar viagem' })).not.toBeInTheDocument();
  });

  it('esconde as ações de quem só lê', async () => {
    useApi({ trip: buildTrip({ role: 'VIEWER' }), stops: [] });
    renderTrip();

    expect(await screen.findByText('O roteiro ainda está vazio.')).toBeInTheDocument();
    expect(screen.getByText('Só leitura')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /parada/i })).not.toBeInTheDocument();
  });

  it('esconde a remoção de parada de quem só lê', async () => {
    useApi({ trip: buildTrip({ role: 'VIEWER' }) });
    renderTrip();

    await screen.findByRole('heading', { name: 'Gramado' });
    expect(screen.queryByRole('button', { name: /Remover/ })).not.toBeInTheDocument();
  });

  it('com o roteiro vazio, convida a adicionar a primeira parada', async () => {
    useApi({ stops: [] });
    renderTrip();

    await userEvent.click(await screen.findByRole('button', { name: 'Adicionar parada' }));
    expect(screen.getByRole('dialog', { name: 'Nova parada' })).toBeInTheDocument();
  });

  it('diz que a viagem não foi encontrada no 404', async () => {
    server.use(http.get(apiUrl('/trips/:id'), () => new HttpResponse(null, { status: 404 })));
    renderTrip();

    expect(await screen.findByText(/Não encontramos essa viagem/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver suas viagens' })).toHaveAttribute(
      'href',
      '/viagens'
    );
  });

  it('mostra o erro da viagem e tenta de novo', async () => {
    server.use(http.get(apiUrl('/trips/:id'), () => new HttpResponse(null, { status: 500 })));
    renderTrip();

    expect(await screen.findByRole('alert')).toHaveTextContent(/servidor teve um problema/);

    useApi();
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Férias no Sul' })
    ).toBeInTheDocument();
  });

  it('mostra o erro do roteiro e tenta de novo', async () => {
    useApi();
    server.use(
      http.get(apiUrl('/trip-destinations'), () => new HttpResponse(null, { status: 500 }))
    );
    renderTrip();

    expect(await screen.findByRole('alert')).toHaveTextContent(/servidor teve um problema/);

    useApi();
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByRole('heading', { name: 'Gramado' })).toBeInTheDocument();
  });
});

describe('TripDetail: galeria, jornada e abas', () => {
  it('mostra as fotos do roteiro, a rota com os km e as abas', async () => {
    useApi();
    renderTrip();

    expect(await screen.findByRole('img', { name: 'Foto de Porto Alegre' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Foto de Gramado' })).toBeInTheDocument();

    const route = screen.getByRole('navigation', { name: 'Rota da viagem' });
    expect(within(route).getByText('Porto Alegre')).toBeInTheDocument();
    expect(within(route).getByText('15–18 dez 2026')).toBeInTheDocument();
    expect(within(route).getByText('80 km')).toBeInTheDocument();
    expect(within(route).getByText('80 km em linha reta')).toBeInTheDocument();

    const tabs = screen.getByRole('navigation', { name: 'Seções da viagem' });
    expect(within(tabs).getByRole('link', { name: 'Roteiro' })).toHaveAttribute(
      'aria-current',
      'page'
    );

    await userEvent.click(within(tabs).getByRole('link', { name: 'Despesas' }));
    expect(within(tabs).getByRole('link', { name: 'Despesas' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(await screen.findByRole('heading', { level: 2, name: 'Despesas' })).toBeInTheDocument();
    expect(
      await screen.findByText(
        'Nenhuma despesa ainda. Quem pagar algo registra aqui, e a divisão sai sozinha.'
      )
    ).toBeInTheDocument();

    await userEvent.click(within(tabs).getByRole('link', { name: 'Orçamento' }));
    expect(await screen.findByRole('heading', { level: 2, name: 'Orçamento' })).toBeInTheDocument();

    await userEvent.click(within(tabs).getByRole('link', { name: 'Pessoas' }));
    expect(await screen.findByRole('heading', { level: 2, name: 'Quem vai' })).toBeInTheDocument();
  });

  it('sem fotos, a rota fica sem galeria; sem paradas, nem a rota aparece', async () => {
    const noPhoto = buildDestination({
      id: 'sem-foto',
      name: 'Canela',
      photoUrl: null,
      latitude: null,
    });
    useApi({
      stops: [
        buildTripDestination({ id: 'a', destinationCatalogId: 'sem-foto' }),
        buildTripDestination({
          id: 'b',
          destinationCatalogId: 'sem-foto',
          arrival: null,
          departure: null,
        }),
      ],
    });
    server.use(http.get(apiUrl('/destination-catalog/:id'), () => HttpResponse.json(noPhoto)));
    const { unmount } = renderTrip();

    const route = await screen.findByRole('navigation', { name: 'Rota da viagem' });
    expect(within(route).getByText('Sem data')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    unmount();

    useApi({ stops: [] });
    renderTrip();
    expect(await screen.findByText(/O roteiro ainda está vazio/)).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Rota da viagem' })).not.toBeInTheDocument();
  });
});

describe('TripDetail: aberta numa aba', () => {
  it('rola até as abas quando abre com ?aba=', async () => {
    useApi();
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    renderWithProviders(
      <Routes>
        <Route path="/viagens/:tripId" element={<TripDetail />} />
      </Routes>,
      { route: '/viagens/trip-1?aba=orcamento' }
    );

    expect(await screen.findByRole('heading', { level: 2, name: 'Orçamento' })).toBeInTheDocument();
    await waitFor(() => expect(scrollTo).toHaveBeenCalled());
    scrollTo.mockRestore();
  });
});

describe('TripDetail: nova parada', () => {
  async function openDialog() {
    await userEvent.click(await screen.findByRole('button', { name: 'Nova parada' }));
    return screen.getByRole('dialog', { name: 'Nova parada' });
  }

  it('busca o destino, escolhe as datas e adiciona no fim do roteiro', async () => {
    const api = useApi();
    let body: unknown = null;
    server.use(
      http.post(apiUrl('/trip-destinations'), async ({ request }) => {
        body = await request.json();
        api.stops = [
          ...STOPS,
          buildTripDestination({ id: 'stop-3', destinationCatalogId: 'canela', order: 2 }),
        ];
        return HttpResponse.json(api.stops[2], { status: 201 });
      })
    );
    renderTrip();
    await screen.findByRole('heading', { name: 'Gramado' });
    const dialog = await openDialog();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Adicionar parada' }));
    expect(within(dialog).getByRole('combobox', { name: 'Destino' })).toHaveAccessibleDescription(
      'Escolha um destino da lista.'
    );

    await userEvent.type(within(dialog).getByRole('combobox', { name: 'Destino' }), 'Can');
    await userEvent.click(await screen.findByRole('option', { name: /Canela/ }));
    expect(within(dialog).getByRole('combobox', { name: 'Destino' })).toHaveValue('Canela, Brasil');

    // Abre no fim da última parada (18 dez, já ocupado) e não passa do fim da viagem (20 dez).
    await userEvent.click(within(dialog).getByRole('button', { name: /^Chegada/ }));
    expect(screen.getByRole('button', { name: /, 21 de dezembro/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /, 18 de dezembro/ })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: /, 19 de dezembro/ }));
    await userEvent.click(screen.getByRole('button', { name: /, 20 de dezembro/ }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Adicionar parada' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(body).toEqual({
      tripId: 'trip-1',
      destinationCatalogId: 'canela',
      arrival: '2026-12-19',
      departure: '2026-12-20',
      order: 2,
    });
    expect(await screen.findByRole('heading', { name: 'Canela' })).toBeInTheDocument();
  });

  it('escolhe pelo teclado e mostra quando a busca não acha nada', async () => {
    useApi({ search: [] });
    renderTrip();
    const dialog = await openDialog();
    const input = within(dialog).getByRole('combobox', { name: 'Destino' });

    await userEvent.type(input, 'Xyz');
    expect(await screen.findByText('Nenhum destino encontrado com "Xyz".')).toBeInTheDocument();

    useApi({ search: [CANELA, GRAMADO] });
    await userEvent.clear(input);
    await userEvent.type(input, 'Ca');
    await screen.findByRole('option', { name: /Gramado/ });
    await userEvent.keyboard('{ArrowDown}{ArrowUp}{ArrowDown}{Enter}');
    expect(input).toHaveValue('Gramado, Brasil');

    // Digitar de novo desfaz a escolha e volta a buscar.
    await userEvent.type(input, 'x');
    expect(input).toHaveValue('Gramado, Brasilx');
    expect(await screen.findByRole('option', { name: /Canela/ })).toBeInTheDocument();
  });

  it('avisa quando a busca falha', async () => {
    useApi();
    server.use(
      http.get(apiUrl('/destination-catalog'), () => new HttpResponse(null, { status: 500 }))
    );
    renderTrip();
    const dialog = await openDialog();

    await userEvent.type(within(dialog).getByRole('combobox', { name: 'Destino' }), 'Can');
    expect(await screen.findByText(/Não foi possível buscar agora/)).toBeInTheDocument();
  });

  it('mostra o erro da API no topo do formulário', async () => {
    useApi();
    server.use(
      http.post(apiUrl('/trip-destinations'), () => new HttpResponse(null, { status: 422 }))
    );
    renderTrip();
    const dialog = await openDialog();

    await userEvent.type(within(dialog).getByRole('combobox', { name: 'Destino' }), 'Can');
    await userEvent.click(await screen.findByRole('option', { name: /Canela/ }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Adicionar parada' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(/Confira e tente de novo/);
  });
});

describe('TripDetail: remover parada', () => {
  it('confirma e remove a parada', async () => {
    const api = useApi();
    server.use(
      http.delete(apiUrl('/trip-destinations/:id'), ({ params }) => {
        api.stops = STOPS.filter((stop) => stop.id !== params.id);
        return new HttpResponse(null, { status: 204 });
      })
    );
    renderTrip();

    await userEvent.click(await screen.findByRole('button', { name: 'Ações de Gramado' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remover do roteiro' }));
    const dialog = screen.getByRole('dialog', { name: 'Remover parada' });
    expect(dialog).toHaveAccessibleDescription(/Gramado sai do roteiro/);

    await userEvent.click(within(dialog).getByRole('button', { name: 'Remover parada' }));
    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: 'Gramado' })).not.toBeInTheDocument()
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('mostra o erro e fecha no "Cancelar"', async () => {
    useApi();
    server.use(
      http.delete(apiUrl('/trip-destinations/:id'), () => new HttpResponse(null, { status: 403 }))
    );
    renderTrip();

    await userEvent.click(await screen.findByRole('button', { name: 'Ações de Gramado' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remover do roteiro' }));
    const dialog = screen.getByRole('dialog', { name: 'Remover parada' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Remover parada' }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(/não tem permissão/);

    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Gramado' })).toBeInTheDocument();
  });
});
