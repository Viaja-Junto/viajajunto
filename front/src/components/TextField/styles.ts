import { cn } from '@/utils/cn';

/** Visual do campo do DS (`input`), compartilhado por TextField e SelectField. */
function fieldClasses(hasError: boolean, className?: string) {
  return cn(
    'h-12 w-full rounded-sm border border-transparent bg-surface px-3.5 text-on-surface transition-colors duration-(--vj-duration-fast) type-body placeholder:text-on-surface-muted hover:border-outline',
    hasError && 'border-error bg-error-container hover:border-error',
    className
  );
}

/** Texto embaixo do campo: erro em vermelho, orientação em cinza. */
function fieldMessageClasses(hasError: boolean) {
  return cn('m-0 type-body-sm', hasError ? 'text-error' : 'text-on-surface-muted');
}

export { fieldClasses, fieldMessageClasses };
