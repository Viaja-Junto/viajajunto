import type { MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { ChevronLeft } from 'lucide-react';

interface BackLinkProps {
  /** Para onde ir quando não há tela anterior no app (ex.: a pessoa abriu o link direto). */
  fallback: string;
  /** O nome da tela de destino ("Suas viagens", "Descobrir"…). */
  label: string;
}

/** Posição no histórico que o React Router guarda; > 0 quer dizer que dá para voltar no app. */
function canGoBack() {
  const state: unknown = window.history.state;
  return typeof state === 'object' && state !== null && 'idx' in state && Number(state.idx) > 0;
}

/**
 * "Voltar" no topo das telas que não estão na barra de navegação. Volta para a tela anterior, se
 * houver; senão, vai para o `fallback`.
 */
function BackLink({ fallback, label }: BackLinkProps) {
  const navigate = useNavigate();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (canGoBack()) {
      event.preventDefault();
      void navigate(-1);
    }
  }

  return (
    <Link
      to={fallback}
      onClick={handleClick}
      draggable={false}
      className="-ml-1 inline-flex h-11 items-center gap-1 self-start rounded-full pr-2 text-on-surface-muted no-underline transition-colors duration-(--vj-duration-fast) type-label hover:text-on-surface"
    >
      <ChevronLeft size={20} strokeWidth={1.75} aria-hidden />
      {label}
    </Link>
  );
}

export default BackLink;
