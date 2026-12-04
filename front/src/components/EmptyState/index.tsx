import type { ReactNode } from 'react';
import * as m from 'motion/react-m';
import { settle } from '@/animations/presets';
import { cn } from '@/utils/cn';

interface EmptyStateProps {
  message: string;
  action?: ReactNode;
  className?: string;
}

/** Estado vazio do DS: frase útil num bloco cinza, com a ação principal quando houver. */
function EmptyState({ message, action, className }: EmptyStateProps) {
  return (
    <m.div
      variants={settle}
      initial="hidden"
      animate="visible"
      className={cn(
        'flex flex-col items-start gap-md rounded-lg bg-surface-sunken p-lg text-on-surface-muted type-body',
        className
      )}
    >
      <p className="m-0">{message}</p>
      {action}
    </m.div>
  );
}

export default EmptyState;
