import { cn } from '@/utils/cn';

interface SkeletonProps {
  className?: string;
}

/**
 * Bloco de carregamento do DS: surface-sunken com a forma final do conteúdo e um brilho que atravessa.
 * Entra com um fade curto e um pequeno atraso, para não piscar quando os dados chegam rápido.
 * Dê a ele o mesmo tamanho, raio e posição do elemento real, para a troca não mexer no layout.
 */
function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden
      className={cn(
        'relative animate-skeleton-in overflow-hidden bg-surface-sunken',
        'after:absolute after:inset-0 after:animate-shimmer after:bg-linear-to-r after:from-transparent after:via-surface-raised/60 after:to-transparent motion-reduce:after:hidden',
        className
      )}
    />
  );
}

export default Skeleton;
