import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Trips from '@/pages/Trips';
import {
  buildDestination,
  buildTrip,
  buildTripDestination,
  buildTripDestinationPage,
  buildTripPage,
} from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';
import { startSession } from '@/test/session';

function renderTrips(route = '/viagens') {
  return renderWithProviders(
    <Routes>
      <Route path="/viagens" element={<Trips />} />
    </Routes>,
    { route }
  );
}

/** Linha da lista com a viagem de nome `name`. */
async function findRow(name: string) {
  const heading = await screen.findByRole('heading', { name });
  const row = heading.closest('li');

  if (!row) {
    throw new Error(`Linha da viagem "${name}" não encontrada`);
  }

  return row;
}

function useTripsHandler(...pages: ReturnType<typeof buildTripPage>[]) {
  const requests: URL[] = [];
  server.use(
    http.get(apiUrl('/trips'), ({ request }) => {
      const url = new URL(request.url);
      requests.push(url);
      const page = Number(url.searchParams.get('page') ?? 1);
      return HttpResponse.json(pages[page - 1] ?? buildTripPage([]));
    })
  );
  return requests;
}

beforeEach(() => {
  startSession();
  vi.useFakeTimers({ now: new Date(2026, 11, 3), toFake: ['Date'] });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Trips', () => {
  it('mostra o skeleton e depois as viagens com datas, papel e status', async () => {
    useTripsHandler(
      buildTripPage([
        buildTrip(),
        buildTrip({
          id: 'trip-2',
          name: 'Fim de semana em Porto Alegre',
          startDate: '2026-10-10T00:00:00.000Z',
          endDate: '2026-10-12T00:00:00.000Z',
          status: 'COMPLETED',
          role: 'VIEWER',
        }),
      ])
    );
    renderTrips();

    expect(screen.getByRole('list', { name: 'Carregando viagens' })).toHaveAttribute(
      'aria-busy',
      'true'
    );

    const first = await findRow('Férias no Sul');
    expect(within(first).getByText('10–20 dez 2026')).toBeInTheDocument();
    expect(within(first).getByText('Planejando, faltam 7 dias')).toBeInTheDocument();

    const second = await findRow('Fim de semana em Porto Alegre');
    expect(within(second).getByText('10–12 out 2026, só leitura')).toBeInTheDocument();
    expect(within(second).getByText('Concluída')).toBeInTheDocument();
  });

  it('filtra pelo status da URL', async () => {
    const requests = useTripsHandler(buildTripPage([buildTrip({ status: 'CONFIRMED' })]));
    renderTrips('/viagens?status=CONFIRMED');

    expect(await screen.findByText('Confirmada')).toBeInTheDocument();
    expect(requests[0]?.searchParams.get('status')).toBe('CONFIRMED');
    expect(screen.getByRole('link', { name: 'Confirmadas' })).toHaveAttribute(
      'aria-current',
      'page'
    );
  });

  it('ignora status inválido na URL', async () => {
    const requests = useTripsHandler(buildTripPage([buildTrip()]));
    renderTrips('/viagens?status=QUALQUER');

    await screen.findByText('Férias no Sul');
    expect(requests[0]?.searchParams.has('status')).toBe(false);
    expect(screen.getByRole('link', { name: 'Todas' })).toHaveAttribute('aria-current', 'page');
  });

  it('carrega mais viagens com "Mostrar mais"', async () => {
    useTripsHandler(
      buildTripPage([buildTrip()], { hasNext: true, total: 2, totalPages: 2 }),
      buildTripPage([buildTrip({ id: 'trip-2', name: 'Carnaval em Salvador' })], {
        page: 2,
        hasPrevious: true,
        total: 2,
        totalPages: 2,
      })
    );
    renderTrips();

    await userEvent.click(await screen.findByRole('button', { name: 'Mostrar mais' }));

    expect(await screen.findByText('Carnaval em Salvador')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Mostrar mais' })).not.toBeInTheDocument();
  });

  it('convida a criar a primeira viagem quando não há nenhuma', async () => {
    useTripsHandler(buildTripPage([]));
    renderTrips();

    expect(await screen.findByText(/Você ainda não tem viagens/)).toBeInTheDocument();
    const [, emptyStateButton] = screen.getAllByRole('button', { name: 'Nova viagem' });
    await userEvent.click(emptyStateButton ?? document.body);
    expect(screen.getByRole('dialog', { name: 'Nova viagem' })).toBeInTheDocument();
  });

  it('oferece ver todas quando o filtro não tem viagens', async () => {
    useTripsHandler(buildTripPage([]));
    renderTrips('/viagens?status=COMPLETED');

    expect(await screen.findByText('Nenhuma viagem em "Concluídas".')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver todas' })).toHaveAttribute('href', '/viagens');
  });

  it('mostra o erro e tenta de novo', async () => {
    server.use(http.get(apiUrl('/trips'), () => new HttpResponse(null, { status: 500 })));
    renderTrips();

    expect(await screen.findByRole('alert')).toHaveTextContent(/servidor teve um problema/);

    useTripsHandler(buildTripPage([buildTrip()]));
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('Férias no Sul')).toBeInTheDocument();
  });
});

describe('Trips: entrar com código', () => {
  it('leva para a tela de entrar numa viagem', async () => {
    useTripsHandler(buildTripPage([]));
    renderTrips();

    expect(screen.getByRole('link', { name: 'Entrar com código' })).toHaveAttribute(
      'href',
      '/viagens/entrar'
    );
  });
});

describe('Trips: nova viagem', () => {
  async function openDialog() {
    await userEvent.click(screen.getByRole('button', { name: 'Nova viagem' }));
    return screen.getByRole('dialog', { name: 'Nova viagem' });
  }

  it('valida o nome antes de enviar', async () => {
    useTripsHandler(buildTripPage([buildTrip()]));
    renderTrips();
    const dialog = await openDialog();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Criar viagem' }));

    expect(
      within(dialog).getByRole('textbox', { name: 'Nome da viagem' })
    ).toHaveAccessibleDescription(/pelo menos 2 letras/);
  });

  it('cria a viagem, fecha o diálogo e atualiza a lista', async () => {
    useTripsHandler(buildTripPage([buildTrip()]));
    let body: unknown = null;
    server.use(
      http.post(apiUrl('/trips'), async ({ request }) => {
        body = await request.json();
        useTripsHandler(
          buildTripPage([buildTrip({ id: 'trip-9', name: 'Carnaval em Salvador' }), buildTrip()])
        );
        return HttpResponse.json(buildTrip({ id: 'trip-9', name: 'Carnaval em Salvador' }), {
          status: 201,
        });
      })
    );
    renderTrips('/viagens?status=CONFIRMED');
    await screen.findByText('Planejando, faltam 7 dias');
    const dialog = await openDialog();

    await userEvent.type(
      within(dialog).getByRole('textbox', { name: 'Nome da viagem' }),
      'Carnaval em Salvador'
    );
    await userEvent.click(within(dialog).getByRole('button', { name: /^Ida/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Próximo mês' }));
    await userEvent.click(screen.getByRole('button', { name: 'Próximo mês' }));
    await userEvent.click(screen.getByRole('button', { name: /12 de fevereiro de 2027/ }));
    await userEvent.click(screen.getByRole('button', { name: /17 de fevereiro de 2027/ }));
    await userEvent.click(within(dialog).getByRole('combobox', { name: 'Moeda' }));
    await userEvent.click(screen.getByRole('option', { name: /Dólar/ }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Criar viagem' }));

    // A lista filtrada recarrega antes da navegação para "Todas": espera a navegação terminar.
    await waitFor(() =>
      expect(screen.getByRole('link', { name: 'Todas' })).toHaveAttribute('aria-current', 'page')
    );
    expect(await screen.findByText('Carnaval em Salvador')).toBeInTheDocument();
    expect(body).toEqual({
      name: 'Carnaval em Salvador',
      startDate: '2027-02-12',
      endDate: '2027-02-17',
      currency: 'USD',
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('mostra o erro da API no topo do formulário', async () => {
    useTripsHandler(buildTripPage([buildTrip()]));
    server.use(http.post(apiUrl('/trips'), () => new HttpResponse(null, { status: 422 })));
    renderTrips();
    const dialog = await openDialog();

    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Nome da viagem' }), 'Férias');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Criar viagem' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(/Confira e tente de novo/);
  });

  it('fecha no "Cancelar" e reabre com o formulário limpo', async () => {
    useTripsHandler(buildTripPage([buildTrip()]));
    renderTrips();
    let dialog = await openDialog();

    await userEvent.type(
      within(dialog).getByRole('textbox', { name: 'Nome da viagem' }),
      'Rascunho'
    );
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    dialog = await openDialog();
    expect(within(dialog).getByRole('textbox', { name: 'Nome da viagem' })).toHaveValue('');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Fechar' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});

describe('Trips: capas', () => {
  it('mostra as fotos das paradas empilhadas e a rota, e abre a viagem pelo cartão', async () => {
    useTripsHandler(
      buildTripPage([
        buildTrip(),
        buildTrip({ id: 'trip-2', name: 'Fim de semana no Rio', status: 'COMPLETED' }),
        buildTrip({ id: 'trip-3', name: 'Mochilão', startDate: null, endDate: null }),
      ])
    );
    const destinations = [
      buildDestination({ id: 'poa', name: 'Porto Alegre', photoUrl: 'https://fotos/poa.jpg' }),
      buildDestination({ id: 'gramado', name: 'Gramado', photoUrl: 'https://fotos/gramado.jpg' }),
      buildDestination({ id: 'rio', name: 'Rio de Janeiro', photoUrl: null }),
    ];
    server.use(
      http.get(apiUrl('/trip-destinations'), () =>
        HttpResponse.json(
          buildTripDestinationPage([
            buildTripDestination({ id: 's1', tripId: 'trip-1', destinationCatalogId: 'poa' }),
            buildTripDestination({ id: 's2', tripId: 'trip-1', destinationCatalogId: 'gramado' }),
            buildTripDestination({ id: 's3', tripId: 'trip-2', destinationCatalogId: 'rio' }),
          ])
        )
      ),
      http.get(apiUrl('/destination-catalog/:id'), ({ params }) =>
        HttpResponse.json(destinations.find((destination) => destination.id === params.id))
      )
    );
    const { container } = renderTrips();

    const sul = await findRow('Férias no Sul');
    expect(await within(sul).findByText('Porto Alegre → Gramado')).toBeInTheDocument();
    expect(within(sul).getByRole('link', { name: 'Férias no Sul' })).toHaveAttribute(
      'href',
      '/viagens/trip-1'
    );
    // Duas fotos, a primeira parada por cima (desenhada por último).
    const photos = [...sul.querySelectorAll('img')].map((img) => img.getAttribute('src'));
    expect(photos).toEqual(['https://fotos/gramado.jpg', 'https://fotos/poa.jpg']);

    const rio = await findRow('Fim de semana no Rio');
    expect(within(rio).getByText('Rio de Janeiro')).toBeInTheDocument();
    expect(rio.querySelector('img')).toBeNull();

    const empty = await findRow('Mochilão');
    expect(within(empty).getByText('Roteiro em aberto')).toBeInTheDocument();
    expect(within(empty).getByText('Sem paradas ainda')).toBeInTheDocument();
    expect(container.querySelectorAll('img')).toHaveLength(2);
  });
});
