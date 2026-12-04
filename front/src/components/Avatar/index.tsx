import { getInitials } from '@/utils/initials';
import { cn } from '@/utils/cn';

interface AvatarProps {
  name: string;
  className?: string;
}

/** Avatar do DS: círculo com as iniciais. O nome fica para o texto ao lado ou para o rótulo do botão. */
function Avatar({ name, className }: AvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary type-label-sm',
        className
      )}
    >
      {getInitials(name)}
    </span>
  );
}

export default Avatar;
