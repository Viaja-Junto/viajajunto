/** Espaço da página enquanto o código dela é baixado. Dura milissegundos; a página traz o próprio skeleton. */
function PageFallback() {
  return (
    <div aria-busy="true" className="min-h-dvh">
      <span className="sr-only">Carregando página</span>
    </div>
  );
}

export default PageFallback;
