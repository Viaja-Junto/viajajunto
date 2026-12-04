import type { Transition, Variants } from 'motion/react';

/**
 * Valores de movimento do DS, em segundos, para o Motion. Espelham os tokens de src/styles/tokens.css
 * (--vj-ease, --vj-duration-fast, --vj-duration): se o DS mudar, mude aqui também.
 */
const EASE = [0.22, 0.8, 0.24, 1] as const;
const DURATION_FAST = 0.14;
const DURATION = 0.24;

/** Atraso entre itens de uma lista. Curto de propósito: a lista "assenta", não desfila. */
const STAGGER = 0.04;

/** Pausa antes de um estado (vazio, erro) aparecer no lugar do skeleton, em segundos. */
const STATE_DELAY = 0.06;

/** Deslocamento de entrada, em px. Pouco o bastante para parecer assentar, não voar. */
const RISE = 8;

const BASE_TRANSITION: Transition = { duration: DURATION, ease: EASE };

/**
 * Curva simétrica para o que só muda de opacidade. A `EASE` chega a 75% em 50ms: boa para
 * movimento, mas num fade sozinho o conteúdo parece "brotar".
 */
const EASE_FADE = [0.4, 0, 0.2, 1] as const;

/** Entrada única de um bloco: aparece e sobe poucos pixels. */
const fadeRise: Variants = {
  hidden: { opacity: 0, y: RISE },
  visible: { opacity: 1, y: 0, transition: BASE_TRANSITION },
};

/** Só aparece, sem se mexer: troca do skeleton pelo conteúdo e o que abre de um campo. */
const fade: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: DURATION, ease: EASE_FADE } },
};

/**
 * Estado que substitui o skeleton (vazio, erro): um fade calmo, que começa depois de um instante e
 * sobe 4px, para o bloco não "brotar" na tela no mesmo quadro em que o skeleton sai.
 */
const settle: Variants = {
  hidden: { opacity: 0, y: RISE / 2 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION, ease: EASE_FADE, delay: STATE_DELAY },
  },
};

/**
 * Linha da jornada (DS), desenhada como uma viagem: o ponto da parada aparece, o trecho até a
 * próxima vai se desenhando e, quando chega, o próximo ponto aparece. `custom` é o índice da
 * parada. Mais curto que o `--vj-duration-route` (1,2s) do protótipo por trecho: orienta sem
 * fazer esperar.
 */
const ROUTE_STEP = 0.5;
const ROUTE_SEGMENT_DURATION = ROUTE_STEP - DURATION_FAST;

const routeDot: Variants = {
  hidden: { scale: 0, opacity: 0 },
  visible: (index: number) => ({
    scale: 1,
    opacity: 1,
    transition: { duration: DURATION, ease: EASE, delay: index * ROUTE_STEP },
  }),
};

const routeSegment: Variants = {
  hidden: { scale: 0 },
  visible: (index: number) => ({
    scale: 1,
    transition: {
      duration: ROUTE_SEGMENT_DURATION,
      ease: EASE_FADE,
      delay: index * ROUTE_STEP + DURATION_FAST,
    },
  }),
};

const routeLabel: Variants = {
  hidden: { opacity: 0, y: RISE / 2 },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: { ...BASE_TRANSITION, delay: index * ROUTE_STEP },
  }),
};

/** Até quantos itens o atraso escalonado cresce (o resto entra junto). */
const STAGGER_MAX_ITEMS = 8;

/**
 * Item de lista que muda por ação da pessoa (parada, atividade, despesa, pessoa): entra subindo
 * (escalonado pelo índice em `custom`) e, ao sair, some fechando o espaço, em vez de pular. Cada
 * item controla a própria entrada (`initial="hidden" animate="visible"`), porque item que chega
 * depois da lista montada não recebe a animação do pai. Use dentro de `AnimatePresence`, com
 * `exit="exit"`.
 */
const listItem: Variants = {
  hidden: { opacity: 0, y: RISE },
  visible: (index: number = 0) => ({
    opacity: 1,
    y: 0,
    height: 'auto',
    transition: { ...BASE_TRANSITION, delay: Math.min(index, STAGGER_MAX_ITEMS) * STAGGER },
  }),
  exit: { opacity: 0, height: 0, transition: BASE_TRANSITION },
};

/** Container de lista: só escalona os filhos. */
const staggerList: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: STAGGER } },
};

export {
  BASE_TRANSITION,
  DURATION,
  DURATION_FAST,
  EASE,
  EASE_FADE,
  fade,
  fadeRise,
  listItem,
  RISE,
  routeDot,
  routeLabel,
  routeSegment,
  settle,
  STAGGER,
  staggerList,
};
