/** Duração da rolagem até uma seção (curta: orienta sem fazer esperar). */
const SCROLL_DURATION_MS = 500;

/** Curva de saída suave, a mesma sensação do `--vj-ease`. */
function easeOutCubic(progress: number) {
  return 1 - (1 - progress) ** 3;
}

/**
 * Rola a janela até deixar o elemento no topo (respeitando o `scroll-margin-top` dele), quadro a
 * quadro. Diferente do `behavior: 'smooth'`, não é cancelada se outra coisa mexer na rolagem no
 * meio (ex.: a restauração de rolagem do router). Com menos movimento pedido, vai direto.
 * Devolve como cancelar a animação (ou `null`, quando não há animação).
 */
function scrollToElement(element: HTMLElement, reduceMotion: boolean) {
  const margin = parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
  // Recalculado a cada quadro: se o conteúdo de cima ainda crescer (foto, lateral), acompanha.
  function targetTop() {
    return element.getBoundingClientRect().top + window.scrollY - margin;
  }
  const start = window.scrollY;

  if (reduceMotion) {
    window.scrollTo(0, targetTop());
    return null;
  }

  const startedAt = performance.now();
  let frame = 0;

  function step(now: number) {
    const progress = Math.min(1, (now - startedAt) / SCROLL_DURATION_MS);
    window.scrollTo(0, start + (targetTop() - start) * easeOutCubic(progress));

    if (progress < 1) {
      frame = requestAnimationFrame(step);
    }
  }

  frame = requestAnimationFrame(step);
  return { cancel: () => cancelAnimationFrame(frame) };
}

export { scrollToElement };
