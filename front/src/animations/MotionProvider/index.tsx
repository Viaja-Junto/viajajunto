import type { ReactNode } from 'react';
import { LazyMotion, MotionConfig } from 'motion/react';
import { BASE_TRANSITION } from '@/animations/presets';

function loadFeatures() {
  return import('@/animations/features').then((module) => module.default);
}

interface MotionProviderProps {
  children: ReactNode;
}

/**
 * Configuração global do Motion:
 * - `LazyMotion` carrega as features de animação sob demanda, fora do bundle inicial. Use sempre
 *   `m.div` de `motion/react-m` (não `motion.div`); o `strict` acusa no console se alguém usar `motion.*`.
 * - `reducedMotion="user"` respeita o `prefers-reduced-motion`: as animações de deslocamento somem.
 */
function MotionProvider({ children }: MotionProviderProps) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user" transition={BASE_TRANSITION}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}

export default MotionProvider;
