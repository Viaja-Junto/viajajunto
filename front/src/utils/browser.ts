/** Recarrega a página. Fica isolado para poder ser trocado nos testes (o jsdom não recarrega). */
function reloadPage() {
  window.location.reload();
}

/** Navegação de página inteira para fora do app (ex.: login com Google). */
function navigateTo(url: string) {
  window.location.assign(url);
}

export { navigateTo, reloadPage };
