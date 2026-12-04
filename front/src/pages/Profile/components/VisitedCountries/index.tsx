import { MapPin } from 'lucide-react';
import * as m from 'motion/react-m';
import { fadeRise, staggerList } from '@/animations/presets';
import SkeletonText from '@/components/SkeletonText';
import CountryMap from '@/pages/Profile/components/VisitedCountries/components/CountryMap';
import { useVisitedCountries } from '@/services/users/queries';
import StateNote from '@/components/StateNote';

/** Países das viagens concluídas, com quantas viagens em cada um. */
function VisitedCountries() {
  const { data, isPending, isError } = useVisitedCountries();

  function renderContent() {
    if (isPending) {
      return <SkeletonText typography="type-body" className="w-48" />;
    }

    if (isError) {
      return (
        <StateNote className="type-body">Não foi possível carregar os países agora.</StateNote>
      );
    }

    const countries = data.filter((country) => country.country);

    if (countries.length === 0) {
      return (
        <StateNote className="type-body">
          Quando uma viagem for concluída, os países dela aparecem aqui.
        </StateNote>
      );
    }

    return (
      <m.ul
        variants={staggerList}
        initial="hidden"
        animate="visible"
        className="m-0 flex list-none flex-wrap gap-sm p-0"
      >
        {countries.map((country) => (
          <m.li
            key={country.countryCode ?? country.country}
            variants={fadeRise}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-surface-raised px-3.5 type-label"
          >
            <MapPin size={16} strokeWidth={1.75} aria-hidden className="text-secondary" />
            {country.country}
            <span className="text-on-surface-muted">
              {country.tripCount === 1 ? '1 viagem' : `${country.tripCount} viagens`}
            </span>
          </m.li>
        ))}
      </m.ul>
    );
  }

  return (
    <section aria-labelledby="paises" className="flex flex-col gap-md">
      <h2 id="paises" className="m-0 type-headline-md">
        Países visitados
      </h2>
      <div className="max-w-[44rem] rounded-lg bg-surface-raised p-md sm:p-lg">
        <CountryMap countryCodes={(data ?? []).map((country) => country.countryCode)} />
      </div>
      {renderContent()}
    </section>
  );
}

export default VisitedCountries;
