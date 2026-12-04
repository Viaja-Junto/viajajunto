import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';
import StopActivities from '@/pages/TripDetail/components/StopActivities';
import { destinationSchema } from '@/services/destinations/schemas';
import type { TripActivity } from '@/services/tripActivities/types';
import { tripDestinationSchema } from '@/services/tripDestinations/schemas';
import {
  buildDestination,
  buildPage,
  buildTouristSpot,
  buildTripActivity,
  buildTripActivityPage,
  buildTripDestination,
  fromApi,
} from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';

const STOP = fromApi(
  tripDestinationSchema,
  buildTripDestination({
    id: 'stop-1',
    arrival: '2026-12-10T00:00:00.000Z',
    departure: '2026-12-12T00:00:00.000Z',
  })
);
const GRAMADO = fromApi(destinationSchema, buildDestination({ id: 'gramado', name: 'Gramado' }));

type ApiActivity = ReturnType<typeof buildTripActivity>;
type ApiSpot = ReturnType<typeof buildTouristSpot>;

const LAGO = buildTouristSpot({ id: 'lago', name: 'Lago Negro', type: 'TOUR' });
const MINI = buildTouristSpot({ id: 'mini', name: 'Mini Mundo', type: 'OTHER' });

// O back chama a atividade do catálogo de `activityCatalogId`.
const ACTIVITIES = [
  buildTripActivity({
    id: 'a1',
    activityCatalogId: 'lago',
    dateTime: new Date(2026, 11, 11, 18, 0).toISOString(),
    durationMinutes: 90,
    expectedCost: 0,
    status: 'CONFIRMED',
  }),
  buildTripActivity({ id: 'a2', activityCatalogId: 'mini', expectedCost: 80, status: 'PENDING' }),
];

function useApi(activities: ApiActivity[] = ACTIVITIES, spots: ApiSpot[] = [LAGO, MINI]) {
  const state = { activities };
  server.use(
    http.get(apiUrl('/trip-activities'), () =>
      HttpResponse.json(buildTripActivityPage(state.activities))
    ),
    http.get(apiUrl('/activity-catalog/:id'), ({ params }) =>
      HttpResponse.json(spots.find((spot) => spot.id === params.id))
    ),
    http.get(apiUrl('/activity-catalog'), () => HttpResponse.json(buildPage(spots)))
  );
  return state;
}

function renderActivities(canEdit = true) {
  return renderWithProviders(
    <StopActivities stop={STOP} destination={GRAMADO} currency="BRL" canEdit={canEdit} />
  );
}

function row(name: string) {
  const heading = screen.getByRole('heading', { name });
  const item = heading.closest('li');

  if (!item) {
    throw new Error(`Atividade "${name}" não encontrada`);
  }

  return item;
}

describe('StopActivities', () => {
  it('lista as atividades com horário, duração, status e custo', async () => {
    useApi();
    renderActivities(false);

    expect(screen.getByLabelText('Carregando atividades')).toBeInTheDocument();
    await screen.findByRole('heading', { name: 'Lago Negro' });

    const lago = row('Lago Negro');
    expect(within(lago).getByText('18:00')).toBeInTheDocument();
    expect(within(lago).getByText('sex, 11')).toBeInTheDocument();
    expect(within(lago).getByText('Passeio, 1h30')).toBeInTheDocument();
    expect(within(lago).getAllByText('Grátis')).not.toHaveLength(0);
    expect(within(lago).queryByText('Em aberto')).not.toBeInTheDocument();

    const mini = row('Mini Mundo');
    expect(within(mini).getByText('Sem horário')).toBeInTheDocument();
    expect(within(mini).getByText('Em aberto')).toBeInTheDocument();
    expect(within(mini).getAllByText(/R\$\s80,00/)).not.toHaveLength(0);

    // Quem só lê não vê as ações.
    expect(screen.queryByRole('button', { name: /Ações de/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Adicionar atividade' })).not.toBeInTheDocument();
  });

  it('mostra quando não há nada planejado', async () => {
    useApi([]);
    renderActivities();

    expect(await screen.findByText('Nada planejado aqui ainda.')).toBeInTheDocument();
  });

  it('avisa quando não carrega e tenta de novo', async () => {
    useApi();
    server.use(http.get(apiUrl('/trip-activities'), () => new HttpResponse(null, { status: 500 })));
    renderActivities();

    expect(await screen.findByText(/Não foi possível carregar as atividades/)).toBeInTheDocument();
    useApi();
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByRole('heading', { name: 'Lago Negro' })).toBeInTheDocument();
  });

  it('confirma, volta para em aberto e remove pelo menu', async () => {
    const api = useApi();
    const patches: unknown[] = [];
    server.use(
      http.patch(apiUrl('/trip-activities/:id'), async ({ request, params }) => {
        const body = (await request.json()) as { status: TripActivity['status'] };
        patches.push(body);
        api.activities = api.activities.map((activity) =>
          activity.id === params.id ? { ...activity, status: body.status } : activity
        );
        return HttpResponse.json(api.activities.find((activity) => activity.id === params.id));
      }),
      http.delete(apiUrl('/trip-activities/:id'), ({ params }) => {
        api.activities = api.activities.filter((activity) => activity.id !== params.id);
        return new HttpResponse(null, { status: 204 });
      })
    );
    renderActivities();
    await screen.findByRole('heading', { name: 'Mini Mundo' });

    await userEvent.click(screen.getByRole('button', { name: 'Ações de Mini Mundo' }));
    await userEvent.click(screen.getByRole('button', { name: 'Marcar como confirmada' }));
    await waitFor(() =>
      expect(within(row('Mini Mundo')).queryByText('Em aberto')).not.toBeInTheDocument()
    );

    await userEvent.click(screen.getByRole('button', { name: 'Ações de Lago Negro' }));
    await userEvent.click(screen.getByRole('button', { name: 'Voltar para em aberto' }));
    expect(await within(row('Lago Negro')).findByText('Em aberto')).toBeInTheDocument();
    expect(patches).toEqual([{ status: 'CONFIRMED' }, { status: 'PENDING' }]);

    await userEvent.click(screen.getByRole('button', { name: 'Ações de Lago Negro' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remover atividade' }));
    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: 'Lago Negro' })).not.toBeInTheDocument()
    );
  });
});

describe('StopActivities: adicionar', () => {
  async function openDialog() {
    await userEvent.click(await screen.findByRole('button', { name: 'Adicionar atividade' }));
    return screen.getByRole('dialog', { name: 'Adicionar atividade' });
  }

  async function choose(dialog: HTMLElement, field: string, option: string) {
    await userEvent.click(within(dialog).getByRole('combobox', { name: field }));
    await userEvent.click(screen.getByRole('option', { name: option }));
  }

  it('escolhe a atividade, o dia, o horário, a duração e o custo', async () => {
    const api = useApi([]);
    let body: unknown = null;
    server.use(
      http.post(apiUrl('/trip-activities'), async ({ request }) => {
        body = await request.json();
        api.activities = [buildTripActivity({ id: 'nova', activityCatalogId: 'lago' })];
        return HttpResponse.json(api.activities[0], { status: 201 });
      })
    );
    renderActivities();
    const dialog = await openDialog();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Adicionar atividade' }));
    expect(
      within(dialog).getByRole('combobox', { name: 'Atividade do catálogo' })
    ).toHaveAccessibleDescription('Escolha um ponto turístico.');

    await choose(dialog, 'Atividade do catálogo', 'Lago Negro');
    await choose(dialog, 'Dia', 'sex, 11 de dez');
    await choose(dialog, 'Horário', '18:00');
    await choose(dialog, 'Duração', '1h30');
    await userEvent.type(
      within(dialog).getByRole('textbox', { name: 'Custo por pessoa' }),
      '45,90'
    );
    await userEvent.click(within(dialog).getByRole('button', { name: 'Adicionar atividade' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(body).toEqual({
      tripDestinationId: 'stop-1',
      activityCatalogId: 'lago',
      dateTime: new Date(2026, 11, 11, 18, 0).toISOString(),
      durationMinutes: 90,
      expectedCost: 45.9,
    });
    expect(await screen.findByRole('heading', { name: 'Lago Negro' })).toBeInTheDocument();
  });

  it('traduz o horário fora da estadia', async () => {
    useApi([]);
    server.use(
      http.post(apiUrl('/trip-activities'), () => new HttpResponse(null, { status: 422 }))
    );
    renderActivities();
    const dialog = await openDialog();

    await choose(dialog, 'Atividade do catálogo', 'Mini Mundo');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Adicionar atividade' }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(/fora da estadia/);
  });

  it('sem atividades no destino, avisa e não deixa enviar', async () => {
    useApi([], []);
    renderActivities();
    const dialog = await openDialog();

    expect(
      await within(dialog).findByText('Ainda não há atividades no catálogo de Gramado.')
    ).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Adicionar atividade' })).toBeDisabled();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('StopActivities: editar', () => {
  it('começa com o que já estava e apaga o que ficou em branco', async () => {
    useApi();
    let body: unknown = null;
    server.use(
      http.patch(apiUrl('/trip-activities/:id'), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(ACTIVITIES[0]);
      })
    );
    renderActivities();

    await userEvent.click(await screen.findByRole('button', { name: 'Ações de Lago Negro' }));
    await userEvent.click(screen.getByRole('button', { name: 'Editar atividade' }));
    const dialog = screen.getByRole('dialog', { name: 'Editar atividade' });

    expect(within(dialog).getByText('Lago Negro')).toBeInTheDocument();
    expect(within(dialog).queryByRole('combobox', { name: 'Atividade do catálogo' })).toBeNull();
    expect(within(dialog).getByRole('combobox', { name: 'Horário' })).toHaveTextContent('18:00');
    expect(within(dialog).getByRole('combobox', { name: 'Duração' })).toHaveTextContent('1h30');
    expect(within(dialog).getByRole('textbox', { name: 'Custo por pessoa' })).toHaveValue('0');

    await userEvent.click(within(dialog).getByRole('combobox', { name: 'Duração' }));
    await userEvent.click(screen.getByRole('option', { name: 'Sem duração' }));
    await userEvent.clear(within(dialog).getByRole('textbox', { name: 'Custo por pessoa' }));
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Custo por pessoa' }), '25,5');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Salvar' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(body).toEqual({
      dateTime: new Date(2026, 11, 11, 18, 0).toISOString(),
      durationMinutes: null,
      expectedCost: 25.5,
    });
  });

  it('mantém um horário fora das opções (ex.: 10:15)', async () => {
    useApi([
      buildTripActivity({
        id: 'a3',
        activityCatalogId: 'lago',
        dateTime: new Date(2026, 11, 10, 10, 15).toISOString(),
        durationMinutes: 45,
      }),
    ]);
    renderActivities();

    await userEvent.click(await screen.findByRole('button', { name: 'Ações de Lago Negro' }));
    await userEvent.click(screen.getByRole('button', { name: 'Editar atividade' }));
    const dialog = screen.getByRole('dialog', { name: 'Editar atividade' });

    expect(within(dialog).getByRole('combobox', { name: 'Horário' })).toHaveTextContent('10:15');
    expect(within(dialog).getByRole('combobox', { name: 'Duração' })).toHaveTextContent('45 min');
  });
});
