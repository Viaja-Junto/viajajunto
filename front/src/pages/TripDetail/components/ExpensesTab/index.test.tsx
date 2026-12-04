import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';
import ExpensesTab from '@/pages/TripDetail/components/ExpensesTab';
import {
  buildCurrentUser,
  buildExpenseSummary,
  buildPage,
  buildTrip,
  buildTripExpense,
  buildTripMember,
  buildTripMemberPage,
} from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';
import { startSession } from '@/test/session';

const NAMES: Record<string, string> = { dono: 'Viajante Demo', ana: 'Ana Souza' };
const TRIP = buildTrip({ createdBy: 'dono' });

type ApiExpense = ReturnType<typeof buildTripExpense>;

// O back guarda dinheiro em centavos e manda a divisão em `split`.
const HOTEL = buildTripExpense({
  id: 'hotel',
  description: 'Hotel',
  payerId: 'dono',
  amount: 120000,
  split: { type: 'equal', participants: ['dono', 'ana'] },
});
const JANTAR = buildTripExpense({
  id: 'jantar',
  description: 'Jantar',
  payerId: 'ana',
  amount: 24000,
  split: { type: 'exact', shares: [{ participant: 'dono', amount: 24000 }] },
});

// O resumo traz só os ids: os nomes vêm das pessoas da viagem.
const BALANCE = buildExpenseSummary({
  total: 144000,
  balances: [
    { participant: 'dono', paid: 120000, owed: 84000, settled: 0, net: 36000 },
    { participant: 'ana', paid: 24000, owed: 60000, settled: 0, net: -36000 },
  ],
  transfers: [{ from: 'ana', to: 'dono', amount: 36000 }],
});

function useApi(expenses: ApiExpense[] = [HOTEL, JANTAR], balance = BALANCE) {
  const state = { expenses, balance };
  server.use(
    http.get(apiUrl('/auth/me'), () => HttpResponse.json(buildCurrentUser({ id: 'dono' }))),
    http.get(apiUrl('/trip-members'), () =>
      HttpResponse.json(buildTripMemberPage([buildTripMember({ userId: 'ana' })]))
    ),
    http.get(apiUrl('/users/:id'), ({ params }) =>
      HttpResponse.json(buildCurrentUser({ id: String(params.id), name: NAMES[String(params.id)] }))
    ),
    http.get(apiUrl('/trip-expenses'), () => HttpResponse.json(buildPage(state.expenses))),
    http.get(apiUrl('/trips/:id/expenses/summary'), () => HttpResponse.json(state.balance))
  );
  return state;
}

function renderTab(trip = TRIP) {
  startSession();
  return renderWithProviders(<ExpensesTab trip={trip} />);
}

describe('ExpensesTab', () => {
  it('mostra o total, o seu saldo, as despesas e o acerto de contas', async () => {
    useApi();
    renderTab();

    expect(await screen.findByText('Hotel')).toBeInTheDocument();
    expect(screen.getByText('Total gasto pelo grupo')).toBeInTheDocument();
    expect(screen.getByText(/R\$\s1\.440,00/)).toBeInTheDocument();
    expect(screen.getByText('Você tem a receber')).toBeInTheDocument();
    expect(screen.getByText('Viajante Demo pagou, dividido entre 2 pessoas')).toBeInTheDocument();
    expect(screen.getByText('Ana Souza pagou, valores diferentes por pessoa')).toBeInTheDocument();

    const settlements = screen.getByRole('region', { name: 'Acerto de contas' });
    expect(within(settlements).getByText(/recebe R\$\s360,00/)).toBeInTheDocument();
    expect(within(settlements).getByText(/deve R\$\s360,00/)).toBeInTheDocument();
  });

  it('mostra quando você deve, está quite ou ninguém deve nada', async () => {
    useApi(
      [],
      buildExpenseSummary({
        balances: [{ participant: 'dono', paid: 0, owed: 5000, settled: 0, net: -5000 }],
      })
    );
    const { unmount } = renderTab();
    expect(await screen.findByText('Você deve')).toBeInTheDocument();
    expect(screen.getByText('Ninguém deve nada por enquanto.')).toBeInTheDocument();
    unmount();

    useApi(
      [],
      buildExpenseSummary({
        balances: [{ participant: 'dono', paid: 0, owed: 0, settled: 0, net: 0 }],
      })
    );
    renderTab();
    expect(await screen.findByText('Você está quite')).toBeInTheDocument();
    expect(screen.getByText('quite')).toBeInTheDocument();
  });

  it('adiciona uma despesa dividida entre as pessoas marcadas', async () => {
    const api = useApi([]);
    let body: unknown = null;
    server.use(
      http.post(apiUrl('/trip-expenses'), async ({ request }) => {
        body = await request.json();
        api.expenses = [buildTripExpense({ id: 'nova', description: 'Pedágio', payerId: 'dono' })];
        return HttpResponse.json(api.expenses[0], { status: 201 });
      })
    );
    renderTab();
    await userEvent.click(await screen.findByRole('button', { name: 'Adicionar despesa' }));
    const dialog = screen.getByRole('dialog', { name: 'Adicionar despesa' });

    await userEvent.click(within(dialog).getByRole('button', { name: 'Adicionar despesa' }));
    expect(within(dialog).getByRole('textbox', { name: 'Descrição' })).toHaveAccessibleDescription(
      /Diga para que foi/
    );

    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Descrição' }), 'Pedágio');
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Valor' }), '30,50');
    // O back não tem categoria de despesa.
    expect(within(dialog).queryByRole('combobox', { name: 'Categoria' })).not.toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('combobox', { name: 'Dia' }));
    await userEvent.click(screen.getByRole('option', { name: 'qui, 10 de dez' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Ana Souza' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Adicionar despesa' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(body).toEqual({
      tripId: 'trip-1',
      payerId: 'dono',
      amount: 3050,
      description: 'Pedágio',
      spentOn: '2026-12-10',
      split: { type: 'equal', participants: ['dono'] },
    });
    expect(await screen.findByText('Pedágio')).toBeInTheDocument();
  });

  it('pede pelo menos uma pessoa para dividir', async () => {
    useApi([]);
    renderTab();
    await userEvent.click(await screen.findByRole('button', { name: 'Adicionar despesa' }));
    const dialog = screen.getByRole('dialog', { name: 'Adicionar despesa' });

    await userEvent.click(within(dialog).getByRole('button', { name: 'Viajante Demo (você)' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Ana Souza' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Adicionar despesa' }));
    expect(
      await within(dialog).findByText('Escolha pelo menos uma pessoa para dividir.')
    ).toBeInTheDocument();
  });

  it('remove uma despesa pelo menu', async () => {
    const api = useApi();
    server.use(
      http.delete(apiUrl('/trip-expenses/:id'), ({ params }) => {
        api.expenses = api.expenses.filter((expense) => expense.id !== params.id);
        return new HttpResponse(null, { status: 204 });
      })
    );
    renderTab();

    await userEvent.click(await screen.findByRole('button', { name: 'Ações de Jantar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remover despesa' }));
    await waitFor(() => expect(screen.queryByText('Jantar')).not.toBeInTheDocument());
  });

  it('quem só acompanha não adiciona nem remove', async () => {
    useApi();
    renderTab(buildTrip({ createdBy: 'dono', role: 'VIEWER' }));

    await screen.findByText('Hotel');
    expect(screen.queryByRole('button', { name: 'Adicionar despesa' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Ações de/ })).not.toBeInTheDocument();
  });

  it('mostra o erro e tenta de novo', async () => {
    useApi();
    server.use(http.get(apiUrl('/trip-expenses'), () => new HttpResponse(null, { status: 500 })));
    renderTab();

    expect(await screen.findByRole('alert')).toHaveTextContent(/servidor teve um problema/);
    useApi();
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('Hotel')).toBeInTheDocument();
  });
});

describe('ExpensesTab: editar', () => {
  it('começa com a despesa e manda tudo de volta, sem o tripId', async () => {
    useApi();
    let body: unknown = null;
    server.use(
      http.patch(apiUrl('/trip-expenses/:id'), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(HOTEL);
      })
    );
    renderTab();

    await userEvent.click(await screen.findByRole('button', { name: 'Ações de Hotel' }));
    await userEvent.click(screen.getByRole('button', { name: 'Editar despesa' }));
    const dialog = screen.getByRole('dialog', { name: 'Editar despesa' });
    const amount = within(dialog).getByRole('textbox', { name: 'Valor' });

    expect(within(dialog).getByRole('textbox', { name: 'Descrição' })).toHaveValue('Hotel');
    expect(amount).toHaveValue('1200,00');

    await userEvent.clear(amount);
    await userEvent.type(amount, '1300');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Salvar' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(body).toEqual({
      payerId: 'dono',
      amount: 130000,
      description: 'Hotel',
      split: { type: 'equal', participants: ['dono', 'ana'] },
    });
  });

  it('mostra o erro ao salvar', async () => {
    useApi();
    server.use(
      http.patch(apiUrl('/trip-expenses/:id'), () => new HttpResponse(null, { status: 422 }))
    );
    renderTab();

    await userEvent.click(await screen.findByRole('button', { name: 'Ações de Hotel' }));
    await userEvent.click(screen.getByRole('button', { name: 'Editar despesa' }));
    const dialog = screen.getByRole('dialog', { name: 'Editar despesa' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Salvar' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(/Confira e tente de novo/);
  });
});

describe('ExpensesTab: valores diferentes', () => {
  it('divide com um valor para cada um e mostra quanto falta', async () => {
    useApi([]);
    let body: unknown = null;
    server.use(
      http.post(apiUrl('/trip-expenses'), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(JANTAR, { status: 201 });
      })
    );
    renderTab();
    await userEvent.click(await screen.findByRole('button', { name: 'Adicionar despesa' }));
    const dialog = screen.getByRole('dialog', { name: 'Adicionar despesa' });

    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Descrição' }), 'Jantar');
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Valor' }), '100');
    await userEvent.click(within(dialog).getByRole('radio', { name: 'Valores diferentes' }));
    expect(within(dialog).queryByRole('button', { name: 'Ana Souza' })).not.toBeInTheDocument();

    const mine = within(dialog).getByRole('textbox', { name: 'Viajante Demo (você)' });
    const ana = within(dialog).getByRole('textbox', { name: 'Ana Souza' });
    await userEvent.type(mine, '70');
    expect(within(dialog).getByText(/Faltam R\$\s30,00/)).toBeInTheDocument();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Adicionar despesa' }));
    expect(
      await within(dialog).findByText(/A soma por pessoa precisa dar o valor/)
    ).toBeInTheDocument();
    expect(body).toBeNull();

    await userEvent.type(ana, '40');
    expect(within(dialog).getByText(/Passou R\$\s10,00/)).toBeInTheDocument();
    await userEvent.clear(ana);
    await userEvent.type(ana, '30');
    expect(within(dialog).getByText('A soma confere com o valor da despesa.')).toBeInTheDocument();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Adicionar despesa' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(body).toEqual({
      tripId: 'trip-1',
      payerId: 'dono',
      amount: 10000,
      description: 'Jantar',
      split: {
        type: 'exact',
        shares: [
          { participant: 'dono', amount: 7000 },
          { participant: 'ana', amount: 3000 },
        ],
      },
    });
  });

  it('recusa valor por pessoa que não é número', async () => {
    useApi([]);
    renderTab();
    await userEvent.click(await screen.findByRole('button', { name: 'Adicionar despesa' }));
    const dialog = screen.getByRole('dialog', { name: 'Adicionar despesa' });

    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Descrição' }), 'Táxi');
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Valor' }), '50');
    await userEvent.click(within(dialog).getByRole('radio', { name: 'Valores diferentes' }));
    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Ana Souza' }), 'abc');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Adicionar despesa' }));

    expect(
      await within(dialog).findByRole('textbox', { name: /Ana Souza: Use só números/ })
    ).toHaveAttribute('aria-invalid', 'true');
  });

  it('edita uma despesa de valores diferentes começando pelos valores de cada um', async () => {
    useApi();
    renderTab();

    await userEvent.click(await screen.findByRole('button', { name: 'Ações de Jantar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Editar despesa' }));
    const dialog = screen.getByRole('dialog', { name: 'Editar despesa' });

    expect(within(dialog).getByRole('radio', { name: 'Valores diferentes' })).toBeChecked();
    expect(within(dialog).getByRole('textbox', { name: 'Viajante Demo (você)' })).toHaveValue(
      '240,00'
    );
    expect(within(dialog).getByRole('textbox', { name: 'Ana Souza' })).toHaveValue('');

    await userEvent.click(within(dialog).getByRole('radio', { name: 'Igual' }));
    expect(within(dialog).getByRole('button', { name: /Viajante Demo/ })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });
});
