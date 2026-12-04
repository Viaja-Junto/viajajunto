import PlacePhotoFallback from '@/components/PlacePhoto/components/PlacePhotoFallback';
import { useImageStatus } from '@/components/PlacePhoto/hooks/useImageStatus';
import Skeleton from '@/components/Skeleton';
import { cn } from '@/utils/cn';

interface PlacePhotoProps {
  src: string | null;
  alt: string;
  /** Tamanho e raio da foto. O carregamento e o substituto ocupam exatamente esse espaço. */
  className?: string;
  /** Foto principal da tela (a maior acima da dobra): baixa logo e com prioridade alta. */
  priority?: boolean;
}

/**
 * Foto do lugar (`photoUrl` da API). Enquanto baixa, mostra o brilho do skeleton no mesmo espaço e a
 * foto entra com fade. Sem foto, ou se ela falhar, mostra o ícone de local sobre surface-sunken. O
 * substituto é decorativo, porque o nome do lugar sempre aparece em texto ao lado.
 */
function PlacePhoto({ src, alt, className, priority = false }: PlacePhotoProps) {
  const { status, ref, onLoad, onError } = useImageStatus();

  if (!src || status === 'failed') {
    return <PlacePhotoFallback className={className} />;
  }

  return (
    <div className={cn('relative overflow-hidden bg-surface-sunken', className)}>
      {status === 'loading' && <Skeleton className="absolute inset-0" />}
      <img
        ref={ref}
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        onLoad={onLoad}
        onError={onError}
        className={cn(
          'block size-full object-cover transition-opacity duration-(--vj-duration) ease-vj motion-reduce:transition-none',
          status === 'loaded' ? 'opacity-100' : 'opacity-0'
        )}
      />
    </div>
  );
}

export default PlacePhoto;
