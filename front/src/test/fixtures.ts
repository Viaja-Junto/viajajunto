import type { z } from 'zod';
import type { CurrentUser } from '@/services/auth/types';
import type { budgetSummarySchema } from '@/services/budgets/schemas';
import type { destinationSchema } from '@/services/destinations/schemas';
import type { spotReviewSchema } from '@/services/reviews/schemas';
import type { touristSpotSchema } from '@/services/touristSpots/schemas';
import type { tripActivitySchema } from '@/services/tripActivities/schemas';
import type { tripDestinationSchema } from '@/services/tripDestinations/schemas';
import type { expenseBalanceSchema, tripExpenseSchema } from '@/services/tripExpenses/schemas';
import type { TripMember } from '@/services/tripMembers/types';
import type { Trip } from '@/services/trips/types';

/*
 * Respostas no formato REAL do back (viaja-junto.server), como chegam pela rede. Os schemas dos
 * serviços traduzem para o formato das telas; para usar uma fixture direto num componente ou
 * util, passe pelo schema com `fromApi(destinationSchema, buildDestination())`.
 */

/** `/destination-catalog`: destino do catálogo. */
type ApiDestination = z.input<typeof destinationSchema>;

/** `/activity-catalog`: atividade do catálogo (o "ponto turístico" das telas). */
type ApiActivity = z.input<typeof touristSpotSchema> & {
  googlePlaceId: string | null;
  source: string | null;
};

/** `/trip-destinations`: parada do roteiro. */
type ApiTripDestination = z.input<typeof tripDestinationSchema>;

/** `/trip-activities`: atividade agendada numa parada. */
type ApiTripActivity = z.input<typeof tripActivitySchema>;

/** `/trip-expenses`: despesa em centavos, com a divisão em `split`. */
type ApiTripExpense = z.input<typeof tripExpenseSchema> & { exchangeRate: number | null };

/** `/trips/:id/expenses/summary`: saldos e transferências em centavos. */
type ApiExpenseSummary = z.input<typeof expenseBalanceSchema>;

/** `/trips/:id/budget/summary`. */
type ApiBudgetSummary = z.input<typeof budgetSummarySchema>;

/** `/reviews`: avaliação de uma atividade do catálogo. */
type ApiReview = z.input<typeof spotReviewSchema>;

const CREATED_AT = '2026-11-01T12:00:00.000Z';

/** Traduz uma fixture da API para o formato das telas, pelo schema do serviço. */
function fromApi<Schema extends z.ZodType>(
  schema: Schema,
  value: z.input<Schema>
): z.output<Schema> {
  return schema.parse(value);
}

/** Página paginada (`{ data, meta }`) com os itens dados. */
function buildPage<Item>(data: Item[], limit = 100) {
  return {
    data,
    meta: {
      page: 1,
      limit,
      total: data.length,
      totalPages: 1,
      hasNext: false,
      hasPrevious: false,
    },
  };
}

function buildDestination(overrides: Partial<ApiDestination> = {}): ApiDestination {
  return {
    id: 'dest-1',
    name: 'Gramado',
    country: 'Brasil',
    countryCode: 'BR',
    category: 'CITY',
    description: null,
    latitude: -29.3746,
    longitude: -50.8764,
    photoUrl: 'https://fotos.exemplo/gramado.jpg',
    averageRating: 4.75,
    reviewCount: 12,
    ...overrides,
  };
}

function buildTouristSpot(overrides: Partial<ApiActivity> = {}): ApiActivity {
  return {
    id: 'spot-1',
    name: 'Lago Negro',
    description: null,
    type: 'TOUR',
    location: null,
    city: 'Gramado',
    country: 'Brasil',
    latitude: -29.3916,
    longitude: -50.8714,
    googlePlaceId: null,
    photoUrl: null,
    mapsUrl: null,
    source: null,
    averageRating: 5,
    reviewCount: 1,
    createdAt: CREATED_AT,
    destinationId: 'dest-1',
    ...overrides,
  };
}

function buildCurrentUser(overrides: Partial<CurrentUser> = {}): CurrentUser {
  return {
    id: 'user-1',
    name: 'Ana Souza',
    email: 'ana@viajajunto.local',
    role: 'USER',
    createdAt: CREATED_AT,
    ...overrides,
  };
}

function buildTrip(overrides: Partial<Trip> = {}): Trip {
  return {
    id: 'trip-1',
    name: 'Férias no Sul',
    description: null,
    startDate: '2026-12-10T00:00:00.000Z',
    endDate: '2026-12-20T00:00:00.000Z',
    status: 'PLANNING',
    createdBy: 'user-1',
    currency: 'BRL',
    role: 'OWNER',
    createdAt: CREATED_AT,
    ...overrides,
  };
}

/** Página de GET /trips com as viagens dadas. */
function buildTripPage(trips: Trip[], meta: Partial<ReturnType<typeof buildPage>['meta']> = {}) {
  const page = buildPage(trips, 20);
  return { ...page, meta: { ...page.meta, ...meta } };
}

function buildTripDestination(overrides: Partial<ApiTripDestination> = {}): ApiTripDestination {
  return {
    id: 'stop-1',
    tripId: 'trip-1',
    destinationCatalogId: 'dest-1',
    arrival: '2026-12-10T00:00:00.000Z',
    departure: '2026-12-14T00:00:00.000Z',
    description: null,
    order: 0,
    ...overrides,
  };
}

/** Página de GET /trip-destinations com as paradas dadas. */
function buildTripDestinationPage(stops: ApiTripDestination[]) {
  return buildPage(stops);
}

function buildTripMember(overrides: Partial<TripMember> = {}): TripMember {
  return {
    id: 'member-1',
    tripId: 'trip-1',
    userId: 'user-2',
    permission: 'EDITOR',
    joinedAt: '2026-11-10T12:00:00.000Z',
    ...overrides,
  };
}

/** Página de GET /trip-members com os convidados dados. */
function buildTripMemberPage(members: TripMember[]) {
  return buildPage(members);
}

function buildTripActivity(overrides: Partial<ApiTripActivity> = {}): ApiTripActivity {
  return {
    id: 'activity-1',
    tripDestinationId: 'stop-1',
    activityCatalogId: 'spot-1',
    dateTime: null,
    durationMinutes: null,
    expectedCost: null,
    status: 'PENDING',
    ...overrides,
  };
}

/** Página de GET /trip-activities com as atividades dadas. */
function buildTripActivityPage(activities: ApiTripActivity[]) {
  return buildPage(activities);
}

function buildBudgetSummary(overrides: Partial<ApiBudgetSummary> = {}): ApiBudgetSummary {
  return {
    currency: 'BRL',
    totalValue: null,
    planned: 0,
    remaining: null,
    overBudget: false,
    spent: 0,
    remainingAfterSpent: null,
    activityCount: 0,
    unpricedActivities: 0,
    byCategory: [],
    ...overrides,
  };
}

/** Despesa de R$ 100,00 (10000 centavos), dividida igual entre quem pagou. */
function buildTripExpense(overrides: Partial<ApiTripExpense> = {}): ApiTripExpense {
  return {
    id: 'expense-1',
    tripId: 'trip-1',
    payerId: 'user-1',
    amount: 10000,
    currency: 'BRL',
    exchangeRate: null,
    description: 'Jantar',
    spentOn: null,
    split: { type: 'equal', participants: ['user-1'] },
    createdBy: 'user-1',
    createdAt: '2026-11-10T12:00:00.000Z',
    ...overrides,
  };
}

function buildExpenseSummary(overrides: Partial<ApiExpenseSummary> = {}): ApiExpenseSummary {
  return { currency: 'BRL', total: 0, balances: [], transfers: [], ...overrides };
}

function buildReview(overrides: Partial<ApiReview> = {}): ApiReview {
  return {
    id: 'review-1',
    userId: 'user-1',
    activityId: 'spot-1',
    rating: 4,
    comment: null,
    createdAt: '2026-11-15T12:00:00.000Z',
    ...overrides,
  };
}

export {
  buildBudgetSummary,
  buildCurrentUser,
  buildDestination,
  buildExpenseSummary,
  buildPage,
  buildReview,
  buildTouristSpot,
  buildTrip,
  buildTripActivity,
  buildTripActivityPage,
  buildTripDestination,
  buildTripDestinationPage,
  buildTripExpense,
  buildTripMember,
  buildTripMemberPage,
  buildTripPage,
  fromApi,
};
