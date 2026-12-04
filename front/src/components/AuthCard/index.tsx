import type { ReactNode } from 'react';
import BackLink from '@/components/BackLink';
import Container from '@/components/Container';
import { ROUTES } from '@/constants/routes';

interface AuthCardProps {
  title: string;
  description?: string;
  children: ReactNode;
  /** "Voltar" acima do cartão (entrar e criar conta). O retorno do Google não tem para onde voltar. */
  showBack?: boolean;
}

/** Moldura das telas de entrar, criar conta e retorno do Google. */
function AuthCard({ title, description, children, showBack = false }: AuthCardProps) {
  return (
    <Container className="flex flex-col pt-md sm:pt-xl">
      {showBack && (
        <div className="mx-auto flex w-full max-w-[26rem] pb-xs">
          <BackLink fallback={ROUTES.home} label="Voltar" />
        </div>
      )}
      <section
        aria-labelledby="auth-title"
        className="mx-auto flex w-full max-w-[26rem] flex-col gap-lg rounded-lg bg-surface-raised p-lg sm:p-xl"
      >
        <header className="flex flex-col gap-xs">
          <h1 id="auth-title" className="m-0 type-headline-lg">
            {title}
          </h1>
          {description && <p className="m-0 text-on-surface-muted type-body">{description}</p>}
        </header>
        {children}
      </section>
    </Container>
  );
}

export default AuthCard;
