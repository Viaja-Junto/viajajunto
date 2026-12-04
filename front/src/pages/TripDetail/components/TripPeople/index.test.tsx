import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';
import TripPeople from '@/pages/TripDetail/components/TripPeople';
import type { TripMember } from '@/services/tripMembers/types';
import type { Trip } from '@/services/trips/types';
import { buildCurrentUser, buildTrip, buildTripMember, buildTripMemberPage } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';
import { startSession } from '@/test/session';

const NAMES: Record<string, string> = { dono: 'Viajante Demo', ana: 'Ana Souza' };

function useApi(members: TripMember[]) {
  const state = { members };
  server.use(
    http.get(apiUrl('/auth/me'), () => HttpResponse.json(buildCurrentUser({ id: 'dono' }))),
    http.get(apiUrl('/trip-members'), () => HttpResponse.json(buildTripMemberPage(state.members))),
    http.get(apiUrl('/users/:id'), ({ params }) =>
      HttpResponse.json(buildCurrentUser({ id: String(params.id), name: NAMES[String(params.id)] }))
    )
  );
  return state;
}

function renderPeople(trip: Trip = buildTrip({ createdBy: 'dono' })) {
  startSession();
  return renderWithProviders(<TripPeople trip={trip} />);
}

const ANA = buildTripMember({ id: 'm-ana', userId: 'ana', permission: 'EDITOR' });

describe('TripPeople', () => {
  it('mostra o dono e os convidados com o papel', async () => {
    useApi([ANA]);
    renderPeople(buildTrip({ createdBy: 'dono', role: 'EDITOR' }));

    expect(screen.getByLabelText('Carregando pessoas')).toBeInTheDocument();
    expect(await screen.findByText('Viajante Demo')).toBeInTheDocument();
    expect(screen.getByText('(você)')).toBeInTheDocument();
    expect(screen.getByText('Criou a viagem')).toBeInTheDocument();
    expect(screen.getByText('Ana Souza')).toBeInTheDocument();
    expect(screen.getByText('Pode editar')).toBeInTheDocument();
    // Quem não é o dono não convida nem gerencia.
    expect(screen.queryByRole('button', { name: 'Convidar' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Papel de/ })).not.toBeInTheDocument();
  });

  it('o dono troca o papel de um convidado', async () => {
    const api = useApi([ANA]);
    let body: unknown = null;
    server.use(
      http.patch(apiUrl('/trip-members/:id'), async ({ request }) => {
        body = await request.json();
        api.members = [{ ...ANA, permission: 'VIEWER' }];
        return HttpResponse.json(api.members[0]);
      })
    );
    renderPeople();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Papel de Ana Souza: Pode editar' })
    );
    expect(screen.getByRole('button', { name: 'Pode editar' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await userEvent.click(screen.getByRole('button', { name: 'Só acompanha' }));

    expect(
      await screen.findByRole('button', { name: 'Papel de Ana Souza: Só acompanha' })
    ).toBeInTheDocument();
    expect(body).toEqual({ permission: 'VIEWER' });
  });

  it('escolher o mesmo papel não chama a API', async () => {
    useApi([ANA]);
    renderPeople();

    await userEvent.click(await screen.findByRole('button', { name: /Papel de Ana Souza/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Pode editar' }));
    expect(screen.queryByRole('button', { name: 'Só acompanha' })).not.toBeInTheDocument();
  });

  it('o dono remove um convidado depois de confirmar', async () => {
    const api = useApi([ANA]);
    server.use(
      http.delete(apiUrl('/trip-members/:id'), () => {
        api.members = [];
        return new HttpResponse(null, { status: 204 });
      })
    );
    renderPeople();

    await userEvent.click(await screen.findByRole('button', { name: /Papel de Ana Souza/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Remover da viagem' }));
    const dialog = screen.getByRole('dialog', { name: 'Remover da viagem' });
    expect(dialog).toHaveAccessibleDescription(/Ana Souza deixa de ver a viagem/);

    await userEvent.click(within(dialog).getByRole('button', { name: 'Remover' }));
    await waitFor(() => expect(screen.queryByText('Ana Souza')).not.toBeInTheDocument());
  });

  it('mostra o erro da remoção e fecha no "Cancelar"', async () => {
    useApi([ANA]);
    server.use(
      http.delete(apiUrl('/trip-members/:id'), () => new HttpResponse(null, { status: 403 }))
    );
    renderPeople();

    await userEvent.click(await screen.findByRole('button', { name: /Papel de Ana Souza/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Remover da viagem' }));
    const dialog = screen.getByRole('dialog', { name: 'Remover da viagem' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Remover' }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(/não tem permissão/);

    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('mostra o erro da lista e tenta de novo', async () => {
    useApi([]);
    server.use(http.get(apiUrl('/trip-members'), () => new HttpResponse(null, { status: 500 })));
    renderPeople();

    expect(await screen.findByRole('alert')).toHaveTextContent(/servidor teve um problema/);
    useApi([]);
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('Viajante Demo')).toBeInTheDocument();
  });
});

describe('TripPeople: convite', () => {
  it('mostra o código, copia o link e o código', async () => {
    useApi([]);
    server.use(
      http.get(apiUrl('/trips/:id/invite-code'), () => HttpResponse.json({ code: 'SERRA234' }))
    );
    const user = userEvent.setup();
    renderPeople();

    await user.click(await screen.findByRole('button', { name: 'Convidar' }));
    const dialog = screen.getByRole('dialog', { name: 'Convidar para a viagem' });
    expect(await within(dialog).findByText('SERRA234')).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Copiar link' }));
    expect(within(dialog).getByRole('button', { name: 'Link copiado' })).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toBe(
      `${window.location.origin}/viagens/entrar?codigo=SERRA234`
    );

    await user.click(within(dialog).getByRole('button', { name: 'Copiar código' }));
    expect(await navigator.clipboard.readText()).toBe('SERRA234');
  });

  it('avisa quando não consegue copiar', async () => {
    useApi([]);
    server.use(
      http.get(apiUrl('/trips/:id/invite-code'), () => HttpResponse.json({ code: 'SERRA234' }))
    );
    const user = userEvent.setup();
    renderPeople();
    await user.click(await screen.findByRole('button', { name: 'Convidar' }));
    const dialog = screen.getByRole('dialog', { name: 'Convidar para a viagem' });
    await within(dialog).findByText('SERRA234');
    navigator.clipboard.writeText = () => Promise.reject(new Error('negado'));

    await user.click(within(dialog).getByRole('button', { name: 'Copiar código' }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(/Não deu para copiar/);
  });

  it('gera outro código depois de confirmar, ou mantém o atual', async () => {
    useApi([]);
    let code = 'SERRA234';
    server.use(
      http.get(apiUrl('/trips/:id/invite-code'), () => HttpResponse.json({ code })),
      http.post(apiUrl('/trips/:id/invite-code/regenerate'), () => {
        code = 'NOVO2345';
        return HttpResponse.json({ code });
      })
    );
    renderPeople();
    await userEvent.click(await screen.findByRole('button', { name: 'Convidar' }));
    const dialog = screen.getByRole('dialog', { name: 'Convidar para a viagem' });
    await within(dialog).findByText('SERRA234');

    await userEvent.click(within(dialog).getByRole('button', { name: 'Gerar outro código' }));
    expect(within(dialog).getByText(/O código atual para de funcionar/)).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Manter o atual' }));
    expect(within(dialog).queryByText(/O código atual para de funcionar/)).not.toBeInTheDocument();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Gerar outro código' }));
    await userEvent.click(
      within(dialog).getAllByRole('button', { name: 'Gerar outro código' })[0] as HTMLElement
    );
    expect(await within(dialog).findByText('NOVO2345')).toBeInTheDocument();
  });
});
