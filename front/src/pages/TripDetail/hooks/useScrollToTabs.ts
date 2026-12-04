import { useEffect, useRef, useState, type RefObject } from 'react';
import { useSearchParams } from 'react-router';
import { TAB_PARAM } from '@/pages/TripDetail/hooks/useTripTab';
import { scrollToElement } from '@/utils/smoothScroll';

/** Tempo para a página assentar (conteúdo e restauração de rolagem do router) antes de rolar. */
const SETTLE_MS = 300;

/**
 * Página aberta já numa aba (`?aba=orcamento`, ao recarregar ou por um link): assim que a viagem
 * carrega, rola suave até as abas, em vez de deixar a pessoa no topo. Só na abertura; trocar de
 * aba depois não rola. Quem pede menos movimento no sistema vai direto, sem animação.
 */
function useScrollToTabs(ready: boolean, targetRef: RefObject<HTMLElement | null>) {
  const [searchParams] = useSearchParams();
  const [openedOnTab] = useState(() => searchParams.has(TAB_PARAM));
  const done = useRef(false);

  useEffect(() => {
    if (!openedOnTab || !ready || done.current) {
      return undefined;
    }

    let scroll: { cancel: () => void } | null = null;
    // Só marca como feito ao rolar de fato: se o efeito for desfeito antes (ex.: StrictMode em
    // dev), ele agenda de novo.
    const timer = setTimeout(() => {
      const element = targetRef.current;

      if (element) {
        done.current = true;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        scroll = scrollToElement(element, reduceMotion);
      }
    }, SETTLE_MS);

    return () => {
      clearTimeout(timer);
      scroll?.cancel();
    };
  }, [openedOnTab, ready, targetRef]);
}

export { useScrollToTabs };
