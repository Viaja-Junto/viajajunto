import Container from '@/components/Container';
import HomeHero from '@/pages/Home/components/HomeHero';
import DestinationExplorer from '@/pages/Home/components/DestinationExplorer';
import TopSpots from '@/pages/Home/components/TopSpots';
import { pageTitle } from '@/utils/pageTitle';

function Home() {
  return (
    <Container className="flex flex-col gap-3xl pt-xl">
      <title>{pageTitle('Descobrir')}</title>
      <HomeHero />
      <DestinationExplorer />
      <TopSpots />
    </Container>
  );
}

export default Home;
