import { Link } from 'react-router';
import * as m from 'motion/react-m';
import { fadeRise, staggerList } from '@/animations/presets';
import { buttonClasses } from '@/components/Button/styles';
import { ROUTES } from '@/constants/routes';
import HeroMosaic from '@/pages/Home/components/HeroMosaic';
import NextTripCard from '@/pages/Home/components/NextTripCard';
import { useIsAuthenticated } from '@/stores/useSessionStore';

/**
 * Abertura do Descobrir: a pergunta, o convite para planejar e o mosaico de fotos dos destinos
 * mais bem avaliados. Quem entrou vê a próxima viagem sobre o mosaico.
 */
function HomeHero() {
  const isAuthenticated = useIsAuthenticated();

  return (
    <section
      aria-labelledby="home-title"
      className="grid items-center gap-xl lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-2xl"
    >
      <m.div variants={staggerList} initial="hidden" animate="visible" className="max-w-[40rem]">
        <m.h1 id="home-title" className="m-0 type-headline-lg sm:type-display" variants={fadeRise}>
          Para onde o grupo vai agora?
        </m.h1>
        <m.p className="mt-md mb-0 text-on-surface-muted type-body-lg" variants={fadeRise}>
          Os destinos e as atividades mais bem avaliados por quem já viajou. Escolha o próximo lugar
          e monte o roteiro junto com a turma.
        </m.p>
        <m.div className="mt-lg flex flex-wrap gap-sm" variants={fadeRise}>
          {isAuthenticated ? (
            <Link to={ROUTES.trips} className={buttonClasses('primary')}>
              Planejar uma viagem
            </Link>
          ) : (
            <>
              <Link to={ROUTES.login} className={buttonClasses('primary')}>
                Começar a planejar
              </Link>
              <Link to={ROUTES.login} className={buttonClasses('soft')}>
                Já tenho conta
              </Link>
            </>
          )}
        </m.div>
      </m.div>
      <HeroMosaic>{isAuthenticated && <NextTripCard />}</HeroMosaic>
    </section>
  );
}

export default HomeHero;
