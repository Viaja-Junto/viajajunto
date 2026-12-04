import { cn } from '@/utils/cn';

type ButtonVariant = 'primary' | 'soft' | 'ghost' | 'danger';

const BASE_CLASSES =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full whitespace-nowrap no-underline transition duration-(--vj-duration-fast) ease-vj type-label active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'h-11 px-5 bg-primary text-on-primary hover:bg-primary-hover',
  soft: 'h-11 px-5 bg-surface-raised text-on-surface ring-1 ring-outline ring-inset hover:bg-surface-sunken',
  ghost: 'h-9 px-3 bg-transparent text-on-surface hover:bg-surface-sunken',
  danger: 'h-11 px-5 bg-error text-on-error',
};

/** Classes dos botões do DS. Use também em `Link` que tem cara de botão. */
function buttonClasses(variant: ButtonVariant = 'primary', className?: string) {
  return cn(BASE_CLASSES, VARIANT_CLASSES[variant], className);
}

export { buttonClasses };
export type { ButtonVariant };
