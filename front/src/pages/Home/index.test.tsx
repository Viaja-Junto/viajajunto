import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Home from '@/pages/Home';
import {
  buildDestination,
  buildPage,
  buildTouristSpot,
  buildTrip,
  buildTripDestination,
  buildTripDestinationPage,
  buildTripPage,
} from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';
import { startSession } from '@/test/session';

function getSection(name: string) {
  return screen.getByRole('region', { name });
}

describe('Home', () => {
  it('mostra o esqueleto enquanto carrega', () => {
    renderWithProviders(<Home />);

    expect(screen.getByLabelText('Carregando destinos')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByLabelText('Carregando atividades')).toBeInTheDocument();
  });

  it('lista os destinos e as atividades mais bem avaliados vindos da API', async () => {
    renderWithProviders(<Home />);

    const destinations = getSection('Explore destinos');
    expect(await within(destinations).findByText('Gramado')).toBeInTheDocument();
    // A categoria do cartão (a mesma palavra também é uma das pílulas de estilo).
    expect(within(within(destinations).getByRole('list')).getByText('Cidade')).toBeInTheDocument();
    expect(within(destinations).getByText('4,8')).toBeInTheDocument();
    expect(within(destinations).getByRole('img', { name: 'Foto de Gramado' })).toBeInTheDocument();
    expect(within(destinations).getByText('Bento Gonçalves')).toBeInTheDocument();

    const spots = getSection('Atividades em destaque');
    expect(await within(spots).findByText('Lago Negro')).toBeInTheDocument();
    expect(within(spots).getByText('Passeio, Gramado')).toBeInTheDocument();
    expect(within(spots).getByText('Outros, Gramado')).toBeInTheDocument();
  });

  it('sem destinos avaliados, mostra os do catálogo', async () => {
    server.use(
      http.get(apiUrl('/destination-catalog/top'), () => HttpResponse.json([])),
      http.get(apiUrl('/destination-catalog'), () =>
        HttpResponse.json(buildPage([buildDestination({ id: 'canela', name: 'Canela' })]))
      )
    );

    renderWithProviders(<Home />);

    expect(await within(getSection('Explore destinos')).findByText('Canela')).toBeInTheDocument();
  });

  it('pede à API a quantidade de itens de cada ranking', async () => {
    const limits: Record<string, string | null> = {};
    server.use(
      http.get(apiUrl('/destination-catalog/top'), ({ request }) => {
        limits.destinations = new URL(request.url).searchParams.get('limit');
        return HttpResponse.json([]);
      }),
      http.get(apiUrl('/destination-catalog'), ({ request }) => {
        limits.catalog = new URL(request.url).searchParams.get('limit');
        return HttpResponse.json(buildPage([]));
      }),
      http.get(apiUrl('/activity-catalog'), ({ request }) => {
        const params = new URL(request.url).searchParams;
        limits.spots = params.get('limit');
        limits.sort = params.get('sort');
        return HttpResponse.json(buildPage([]));
      })
    );

    renderWithProviders(<Home />);

    await screen.findByText(/Nenhum destino avaliado ainda/);
    expect(limits).toEqual({ destinations: '6', catalog: '6', spots: '8', sort: 'rating' });
  });

  it('mostra o estado vazio quando o catálogo está vazio', async () => {
    server.use(
      http.get(apiUrl('/destination-catalog/top'), () => HttpResponse.json([])),
      http.get(apiUrl('/destination-catalog'), () => HttpResponse.json(buildPage([]))),
      http.get(apiUrl('/activity-catalog'), () => HttpResponse.json(buildPage([])))
    );

    renderWithProviders(<Home />);

    expect(await screen.findByText(/Nenhum destino avaliado ainda/)).toBeInTheDocument();
    expect(await screen.findByText('Nenhuma atividade no catálogo ainda.')).toBeInTheDocument();
  });

  it('mostra o erro e recarrega ao tentar de novo', async () => {
    let attempts = 0;
    server.use(
      http.get(apiUrl('/destination-catalog/top'), () => {
        attempts += 1;
        return attempts === 1
          ? HttpResponse.json(
              { statusCode: 500, message: 'Internal', error: 'Internal' },
              { status: 500 }
            )
          : HttpResponse.json([]);
      }),
      http.get(apiUrl('/destination-catalog'), () => HttpResponse.json(buildPage([]))),
      http.get(apiUrl('/activity-catalog'), () => HttpResponse.error())
    );

    renderWithProviders(<Home />);

    const destinations = getSection('Explore destinos');
    expect(await within(destinations).findByRole('alert')).toHaveTextContent(
      'O servidor teve um problema ao carregar.'
    );
    expect(
      await within(getSection('Atividades em destaque')).findByRole('alert')
    ).toHaveTextContent('Confira sua conexão');

    await userEvent.click(within(destinations).getByRole('button', { name: 'Tentar de novo' }));

    expect(
      await within(destinations).findByText(/Nenhum destino avaliado ainda/)
    ).toBeInTheDocument();
  });
});

const SPOTS_WITH_PHOTOS = [
  buildTouristSpot({ id: 's1', name: 'Cataratas', photoUrl: 'https://fotos/cataratas.jpg' }),
  buildTouristSpot({ id: 's2', name: 'Cristo Redentor', photoUrl: 'https://fotos/cristo.jpg' }),
  buildTouristSpot({ id: 's3', name: 'Lago Negro', photoUrl: 'https://fotos/lago.jpg' }),
];

describe('Home: abertura', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('para quem não entrou, convida a entrar e mostra o mosaico das atividades', async () => {
    server.use(
      http.get(apiUrl('/activity-catalog'), () => HttpResponse.json(buildPage(SPOTS_WITH_PHOTOS)))
    );
    renderWithProviders(<Home />);

    const hero = getSection('Para onde o grupo vai agora?');
    // A conta é criada no primeiro login com Google: não há tela de cadastro.
    expect(within(hero).getByRole('link', { name: 'Começar a planejar' })).toHaveAttribute(
      'href',
      '/entrar'
    );
    expect(within(hero).getByRole('link', { name: 'Já tenho conta' })).toHaveAttribute(
      'href',
      '/entrar'
    );
    expect(await within(hero).findByRole('img', { name: 'Foto de Cataratas' })).toBeInTheDocument();
    expect(within(hero).getByText('Cristo Redentor')).toBeInTheDocument();
    expect(within(hero).queryByText('Sua próxima viagem')).not.toBeInTheDocument();
  });

  it('sem 3 fotos, não mostra o mosaico', async () => {
    server.use(
      http.get(apiUrl('/activity-catalog'), () =>
        HttpResponse.json(buildPage(SPOTS_WITH_PHOTOS.slice(0, 2)))
      )
    );
    renderWithProviders(<Home />);

    await screen.findAllByText('Cristo Redentor');
    expect(
      within(getSection('Para onde o grupo vai agora?')).queryByRole('img')
    ).not.toBeInTheDocument();
  });

  it('para quem entrou, mostra a próxima viagem sobre o mosaico, com a rota', async () => {
    startSession();
    vi.useFakeTimers({ now: new Date(2026, 11, 3), toFake: ['Date'] });
    server.use(
      http.get(apiUrl('/activity-catalog'), () => HttpResponse.json(buildPage(SPOTS_WITH_PHOTOS))),
      http.get(apiUrl('/trips'), () =>
        HttpResponse.json(
          buildTripPage([
            buildTrip({ id: 'passada', name: 'Já foi', status: 'COMPLETED' }),
            buildTrip({
              id: 'depois',
              name: 'Carnaval',
              startDate: '2027-02-12T00:00:00.000Z',
              endDate: '2027-02-17T00:00:00.000Z',
            }),
            buildTrip({ id: 'trip-1', name: 'Férias no Sul' }),
            buildTrip({ id: 'sem-data', name: 'Um dia', startDate: null, endDate: null }),
          ])
        )
      ),
      http.get(apiUrl('/trip-destinations'), () =>
        HttpResponse.json(
          buildTripDestinationPage(
            ['poa', 'gramado', 'canela', 'bento'].map((destinationCatalogId, index) =>
              buildTripDestination({ id: `s${index}`, destinationCatalogId })
            )
          )
        )
      ),
      http.get(apiUrl('/destination-catalog/:id'), ({ params }) =>
        HttpResponse.json(
          buildDestination({ id: String(params.id), name: `Destino ${String(params.id)}` })
        )
      )
    );
    renderWithProviders(<Home />);

    const hero = getSection('Para onde o grupo vai agora?');
    expect(within(hero).getByRole('link', { name: 'Planejar uma viagem' })).toHaveAttribute(
      'href',
      '/viagens'
    );
    expect(await within(hero).findByText('Sua próxima viagem')).toBeInTheDocument();
    expect(within(hero).getByRole('link', { name: 'Férias no Sul' })).toHaveAttribute(
      'href',
      '/viagens/trip-1'
    );
    expect(within(hero).getByText('Planejando, faltam 7 dias')).toBeInTheDocument();
    expect(await within(hero).findByText('Destino poa')).toBeInTheDocument();
    expect(within(hero).getByText('+1')).toBeInTheDocument();
  });
});

describe('Home: destinos por estilo', () => {
  it('troca os mais bem avaliados pelos destinos de uma categoria', async () => {
    let category: string | null = null;
    server.use(
      http.get(apiUrl('/destination-catalog'), ({ request }) => {
        category = new URL(request.url).searchParams.get('category');
        return HttpResponse.json(
          buildPage([buildDestination({ id: 'floripa', name: 'Florianópolis', category: 'BEACH' })])
        );
      })
    );
    renderWithProviders(<Home />);
    const destinations = getSection('Explore destinos');
    await within(destinations).findByText('Gramado');

    await userEvent.click(within(destinations).getByRole('button', { name: 'Praia' }));
    expect(within(destinations).getByRole('button', { name: 'Praia' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(await within(destinations).findByText('Florianópolis')).toBeInTheDocument();
    expect(category).toBe('BEACH');

    server.use(http.get(apiUrl('/destination-catalog'), () => HttpResponse.json(buildPage([]))));
    await userEvent.click(within(destinations).getByRole('button', { name: 'Natureza' }));
    expect(
      await within(destinations).findByText('Ainda não há destinos de natureza publicados.')
    ).toBeInTheDocument();

    await userEvent.click(within(destinations).getByRole('button', { name: 'Mais bem avaliados' }));
    expect(await within(destinations).findByText('Gramado')).toBeInTheDocument();
  });
});
