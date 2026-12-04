import type { ComponentProps } from 'react';
import { LoaderCircle } from 'lucide-react';
import { buttonClasses, type ButtonVariant } from '@/components/Button/styles';
import { cn } from '@/utils/cn';

interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant;
  /**
   * Ação em andamento (ex.: mutation pendente): o botão fica desabilitado, só com o spinner.
   * O texto continua no lugar (invisível), para o botão não mudar de largura e o leitor de tela
   * seguir lendo o nome dele.
   */
  loading?: boolean;
}

/** Botões do DS: button-primary, button-soft, button-ghost e button-danger. */
function Button({
  variant = 'primary',
  type = 'button',
  loading = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses(
        variant,
        cn('relative', loading && 'disabled:cursor-progress', className)
      )}
      {...props}
    >
      {loading && (
        <LoaderCircle
          size={18}
          strokeWidth={1.75}
          className="absolute animate-spin motion-reduce:animate-none"
          aria-hidden
        />
      )}
      <span className={cn('inline-flex items-center gap-2', loading && 'opacity-0')}>
        {children}
      </span>
    </button>
  );
}

export default Button;
