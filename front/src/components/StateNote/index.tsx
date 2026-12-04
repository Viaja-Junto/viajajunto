import type { ReactNode } from 'react';
import * as m from 'motion/react-m';
import { settle } from '@/animations/presets';
import { cn } from '@/utils/cn';

interface StateNoteProps {
  children: ReactNode;
  className?: string;
}

/**
 * Frase curta de estado (vazio ou erro) onde um `EmptyState` seria grande demais, como numa parada
 * ou num painel. Entra com o mesmo fade calmo, para não brotar no lugar do skeleton.
 */
function StateNote({ children, className }: StateNoteProps) {
  return (
    <m.p
      variants={settle}
      initial="hidden"
      animate="visible"
      className={cn('m-0 text-on-surface-muted', className)}
    >
      {children}
    </m.p>
  );
}

export default StateNote;
