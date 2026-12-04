import { Link, useRouteError } from 'react-router';
import Button from '@/components/Button';
import { buttonClasses } from '@/components/Button/styles';
import Container from '@/components/Container';
import { ROUTES } from '@/constants/routes';
import { reloadPage } from '@/utils/browser';
import { isChunkLoadError } from '@/utils/chunkError';
import { pageTitle } from '@/utils/pageTitle';

const COPY = {
  outdated: {
    title: 'Saiu uma versão nova do ViajaJunto.',
    description: 'Recarregue a página para continuar de onde parou.',
  },
  crash: {
    title: 'Esta página teve um problema.',
    description: 'Recarregue a página. Se continuar, volte para o início e tente de novo.',
  },
} as const;

/** Error Boundary das rotas: qualquer erro de renderização cai aqui, e não numa tela branca. */
function RouteError() {
  const error = useRouteError();
  const copy = isChunkLoadError(error) ? COPY.outdated : COPY.crash;

  return (
    <Container className="flex flex-col items-start gap-md pt-3xl">
      <title>{pageTitle('Erro')}</title>
      <h1 className="m-0 type-headline-lg">{copy.title}</h1>
      <p className="m-0 text-on-surface-muted type-body-lg">{copy.description}</p>
      <div className="flex flex-wrap gap-sm">
        <Button onClick={reloadPage}>Recarregar a página</Button>
        <Link to={ROUTES.home} reloadDocument className={buttonClasses('ghost', 'h-11 px-5')}>
          Voltar para o início
        </Link>
      </div>
    </Container>
  );
}

export default RouteError;
