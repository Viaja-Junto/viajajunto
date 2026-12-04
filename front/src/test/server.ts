import { http, HttpResponse } from 'msw/http';
import { setupServer } from 'msw/node';
import { API_URL } from '@/services/api';
import {
  buildBudgetSummary,
  buildCurrentUser,
  buildDestination,
  buildExpenseSummary,
  buildPage,
  buildTouristSpot,
  buildTripActivityPage,
  buildTripDestinationPage,
  buildTripMemberPage,
} from '@/test/fixtures';

/** Caminho completo da API, para usar nos handlers: apiUrl('/destination-catalog/top'). */
function apiUrl(path: string) {
  return `${API_URL}${path}`;
}

/**
 * Respostas padrão da API, no formato do back (viaja-junto.server). Cada teste pode sobrescrever
 * com server.use(...).
 */
const handlers = [
  http.get(apiUrl('/destination-catalog/top'), () =>
    HttpResponse.json([
      buildDestination(),
      buildDestination({
        id: 'dest-2',
        name: 'Bento Gonçalves',
        category: null,
        photoUrl: null,
        averageRating: 4.2,
      }),
    ])
  ),
  // Catálogo de atividades: o "mais bem avaliadas" da Home é o catálogo ordenado pela nota.
  http.get(apiUrl('/activity-catalog'), () =>
    HttpResponse.json(
      buildPage([
        buildTouristSpot(),
        buildTouristSpot({ id: 'spot-2', name: 'Usina do Gasômetro', type: 'OTHER' }),
      ])
    )
  ),
  // Capas da lista de viagens: sem paradas, a não ser que o teste diga outra coisa.
  http.get(apiUrl('/trip-destinations'), () => HttpResponse.json(buildTripDestinationPage([]))),
  // Viagem sem convidados; cada conta responde com o próprio id.
  http.get(apiUrl('/trip-members'), () => HttpResponse.json(buildTripMemberPage([]))),
  // Viagem sem orçamento e sem despesas.
  http.get(apiUrl('/trips/:id/budget/summary'), () => HttpResponse.json(buildBudgetSummary())),
  http.get(apiUrl('/budgets'), () => HttpResponse.json(buildPage([]))),
  http.get(apiUrl('/trip-expenses'), () => HttpResponse.json(buildPage([]))),
  http.get(apiUrl('/trips/:id/expenses/summary'), () => HttpResponse.json(buildExpenseSummary())),
  // Nenhuma notificação.
  http.get(apiUrl('/notifications/unread-count'), () => HttpResponse.json({ unread: 0 })),
  // Paradas sem atividades.
  http.get(apiUrl('/trip-activities'), () => HttpResponse.json(buildTripActivityPage([]))),
  http.get(apiUrl('/users/:id'), ({ params }) =>
    HttpResponse.json(buildCurrentUser({ id: String(params.id) }))
  ),
];

const server = setupServer(...handlers);

export { apiUrl, server };
