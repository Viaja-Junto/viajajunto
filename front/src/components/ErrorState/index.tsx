import * as m from 'motion/react-m';
import { settle } from '@/animations/presets';
import Button from '@/components/Button';
import { cn } from '@/utils/cn';
import { getErrorMessage } from '@/utils/errorMessage';

interface ErrorStateProps {
  error: unknown;
  onRetry?: () => void;
  /** Nova tentativa em andamento: o botão mostra o loading. */
  retrying?: boolean;
  className?: string;
}

/** Erro do DS: diz o que houve e como resolver, sem "Ops!" nem pedido de desculpas. */
function ErrorState({ error, onRetry, retrying = false, className }: ErrorStateProps) {
  return (
    <m.div
      variants={settle}
      initial="hidden"
      animate="visible"
      role="alert"
      className={cn(
        'flex flex-col items-start gap-md rounded-lg bg-surface-sunken p-lg text-on-surface type-body',
        className
      )}
    >
      <p className="m-0">{getErrorMessage(error)}</p>
      {onRetry && (
        <Button variant="soft" onClick={onRetry} loading={retrying}>
          Tentar de novo
        </Button>
      )}
    </m.div>
  );
}

export default ErrorState;
