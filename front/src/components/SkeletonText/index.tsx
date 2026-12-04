import Skeleton from '@/components/Skeleton';
import { cn } from '@/utils/cn';

type Typography =
  | 'type-display'
  | 'type-headline-lg'
  | 'type-headline-md'
  | 'type-title'
  | 'type-body-lg'
  | 'type-body'
  | 'type-body-sm'
  | 'type-label'
  | 'type-label-sm'
  | 'type-number-lg'
  | 'type-number';

interface SkeletonTextProps {
  /** A mesma classe type-* do texto real: a linha fica com a altura exata dele. */
  typography: Typography;
  /** Largura da barra (ex.: w-2/3, w-24). */
  className?: string;
  /** Tipografia de outras larguras, quando o texto real muda de tamanho (ex.: sm:type-display). */
  responsiveTypography?: string;
}

/** Linha de texto em carregamento, com a altura de linha da tipografia real. */
function SkeletonText({ typography, className, responsiveTypography }: SkeletonTextProps) {
  return (
    <div aria-hidden className={cn(typography, responsiveTypography)}>
      <Skeleton className={cn('inline-block h-[1em] rounded-full align-middle', className)} />
    </div>
  );
}

export default SkeletonText;
export type { Typography };
