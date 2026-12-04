const MAIN_CONTENT_ID = 'conteudo';

/** Primeiro item do Tab: leva quem usa teclado ou leitor de tela direto ao conteúdo. */
function SkipLink() {
  return (
    <a
      href={`#${MAIN_CONTENT_ID}`}
      className="sr-only rounded-full bg-surface-raised px-md py-sm text-on-surface shadow-float type-label focus:not-sr-only focus:fixed focus:top-sm focus:left-sm focus:z-50"
    >
      Pular para o conteúdo
    </a>
  );
}

export { MAIN_CONTENT_ID };
export default SkipLink;
