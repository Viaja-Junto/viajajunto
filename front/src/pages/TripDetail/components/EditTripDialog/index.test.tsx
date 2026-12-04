import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import EditTripButton from '@/pages/TripDetail/components/EditTripDialog';
import { buildTrip } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';

const TRIP = buildTrip({ description: 'Serra gaúcha.' });

function renderButton() {
  return renderWithProviders(
    <Routes>
      <Route path="/viagens/:tripId" element={<EditTripButton trip={TRIP} />} />
      <Route path="/viagens" element={<p>Suas viagens</p>} />
    </Routes>,
    { route: '/viagens/trip-1' }
  );
}

async function openDialog() {
  await userEvent.click(screen.getByRole('button', { name: 'Editar viagem' }));
  return screen.getByRole('dialog', { name: 'Editar viagem' });
}

describe('EditTripButton', () => {
  it('começa com os dados atuais e salva as mudanças', async () => {
    let body: unknown = null;
    server.use(
      http.patch(apiUrl('/trips/:id'), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ ...TRIP, name: 'Férias na serra' });
      })
    );
    renderButton();
    const dialog = await openDialog();
    const name = within(dialog).getByRole('textbox', { name: 'Nome da viagem' });

    expect(name).toHaveValue('Férias no Sul');
    expect(within(dialog).getByRole('textbox', { name: 'Descrição' })).toHaveValue('Serra gaúcha.');

    await userEvent.clear(name);
    await userEvent.click(within(dialog).getByRole('button', { name: 'Salvar' }));
    expect(name).toHaveAccessibleDescription(/pelo menos 2 letras/);

    await userEvent.type(name, 'Férias na serra');
    await userEvent.click(within(dialog).getByRole('combobox', { name: 'Status' }));
    await userEvent.click(screen.getByRole('option', { name: 'Confirmada' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Salvar' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(body).toEqual({
      name: 'Férias na serra',
      description: 'Serra gaúcha.',
      startDate: '2026-12-10',
      endDate: '2026-12-20',
      status: 'CONFIRMED',
      currency: 'BRL',
    });
  });

  it('mostra o erro da API no topo do formulário', async () => {
    server.use(http.patch(apiUrl('/trips/:id'), () => new HttpResponse(null, { status: 403 })));
    renderButton();
    const dialog = await openDialog();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Salvar' }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(/não tem permissão/);
  });

  it('apaga a viagem depois de confirmar e volta para a lista', async () => {
    server.use(http.delete(apiUrl('/trips/:id'), () => new HttpResponse(null, { status: 204 })));
    renderButton();
    const dialog = await openDialog();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Apagar viagem' }));
    const confirm = screen.getByRole('dialog', { name: 'Apagar viagem' });
    expect(confirm).toHaveAccessibleDescription(/Não dá para desfazer/);

    await userEvent.click(within(confirm).getByRole('button', { name: 'Apagar viagem' }));
    expect(await screen.findByText('Suas viagens')).toBeInTheDocument();
  });

  it('mostra o erro ao apagar e fecha no "Cancelar"', async () => {
    server.use(http.delete(apiUrl('/trips/:id'), () => new HttpResponse(null, { status: 500 })));
    renderButton();
    const dialog = await openDialog();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Apagar viagem' }));
    const confirm = screen.getByRole('dialog', { name: 'Apagar viagem' });

    await userEvent.click(within(confirm).getByRole('button', { name: 'Apagar viagem' }));
    expect(await within(confirm).findByRole('alert')).toHaveTextContent(
      /servidor teve um problema/
    );
    await userEvent.click(within(confirm).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
