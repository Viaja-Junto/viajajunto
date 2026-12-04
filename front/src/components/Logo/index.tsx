import { Link } from 'react-router';
import { ROUTES } from '@/constants/routes';

function Logo() {
  return (
    <Link
      to={ROUTES.home}
      draggable={false}
      aria-label="ViajaJunto, página inicial"
      className="inline-flex items-center gap-2 rounded-full text-lg leading-none font-semibold tracking-headline-md text-on-surface no-underline"
    >
      {/* O mesmo desenho do ícone da aba (public/favicon.svg). */}
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
        <rect width="32" height="32" rx="9" fill="var(--vj-accent)" />
        <path
          d="M8.5 22.5 C 11 12, 21 20, 23.5 9.5"
          fill="none"
          stroke="var(--vj-surface-raised)"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <circle cx="8.5" cy="22.5" r="3.6" fill="var(--vj-ink)" />
        <circle cx="23.5" cy="9.5" r="3.6" fill="var(--vj-ink)" />
      </svg>
      {/* No celular só o símbolo, para caber a navegação; o nome fica no aria-label. */}
      <span className="hidden sm:inline">viajajunto</span>
    </Link>
  );
}

export default Logo;
