import type { ComponentType } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router';
import AppLayout from '@/components/AppLayout';
import GuestOnly from '@/components/GuestOnly';
import RequireAuth from '@/components/RequireAuth';
import PageFallback from '@/components/PageFallback';
import { ROUTES } from '@/constants/routes';
import Home from '@/pages/Home';
import RouteError from '@/pages/RouteError';

interface PageModule {
  default: ComponentType;
}

/**
 * Página carregada sob demanda: cada uma vira um arquivo no build e só é baixada ao ser aberta.
 * A Home fica fora porque é a porta de entrada.
 */
function lazyPage(load: () => Promise<PageModule>): Pick<RouteObject, 'lazy' | 'HydrateFallback'> {
  return {
    lazy: async () => ({ Component: (await load()).default }),
    HydrateFallback: PageFallback,
  };
}

const routes: RouteObject[] = [
  {
    Component: AppLayout,
    // Se o próprio layout quebrar.
    ErrorBoundary: RouteError,
    children: [
      {
        // Erro de uma página: o topo continua na tela.
        ErrorBoundary: RouteError,
        children: [
          { path: ROUTES.home, Component: Home },
          {
            // Só para quem não entrou. Quem já entrou vai para a rota de volta.
            Component: GuestOnly,
            children: [{ path: ROUTES.login, ...lazyPage(() => import('@/pages/Login')) }],
          },
          { path: ROUTES.search, ...lazyPage(() => import('@/pages/Search')) },
          { path: ROUTES.destination, ...lazyPage(() => import('@/pages/DestinationDetail')) },
          { path: ROUTES.spot, ...lazyPage(() => import('@/pages/SpotDetail')) },
          { path: ROUTES.authCallback, ...lazyPage(() => import('@/pages/AuthCallback')) },
          {
            // Páginas que exigem login. Sem sessão, vão para o login com a rota de volta.
            Component: RequireAuth,
            children: [
              { path: ROUTES.trips, ...lazyPage(() => import('@/pages/Trips')) },
              { path: ROUTES.profile, ...lazyPage(() => import('@/pages/Profile')) },
              { path: ROUTES.notifications, ...lazyPage(() => import('@/pages/Notifications')) },
              { path: ROUTES.joinTrip, ...lazyPage(() => import('@/pages/JoinTrip')) },
              { path: ROUTES.trip, ...lazyPage(() => import('@/pages/TripDetail')) },
            ],
          },
          { path: '*', ...lazyPage(() => import('@/pages/NotFound')) },
        ],
      },
    ],
  },
];

const router = createBrowserRouter(routes);

export { routes, router };
