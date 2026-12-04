import { MapPin } from 'lucide-react';
import { cn } from '@/utils/cn';

interface PlacePhotoFallbackProps {
  className?: string;
}

/** Lugar sem foto (ou com foto quebrada): ícone de local sobre surface-sunken, no mesmo tamanho. */
function PlacePhotoFallback({ className }: PlacePhotoFallbackProps) {
  return (
    <div
      aria-hidden
      className={cn('grid place-items-center bg-surface-sunken text-on-surface-muted', className)}
    >
      <MapPin size={22} strokeWidth={1.75} aria-hidden />
    </div>
  );
}

export default PlacePhotoFallback;
