import { afterEach, describe, expect, it, vi } from 'vitest';
import { scrollToElement } from '@/utils/smoothScroll';

function buildElement(top: number) {
  const element = document.createElement('div');
  element.style.scrollMarginTop = '68px';
  element.getBoundingClientRect = () => ({ top }) as DOMRect;
  document.body.append(element);
  return element;
}

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('scrollToElement', () => {
  it('com menos movimento, vai direto, descontando a margem de cima', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    expect(scrollToElement(buildElement(800), true)).toBeNull();
    expect(scrollTo).toHaveBeenCalledWith(0, 732);
  });

  it('anima quadro a quadro até o destino e pode ser cancelada', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      frames.push(callback);
      return frames.length;
    });
    const cancel = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
    const start = performance.now();

    const scroll = scrollToElement(buildElement(800), false);
    frames.shift()?.(start + 250);
    frames.shift()?.(start + 1000);

    expect(scrollTo).toHaveBeenLastCalledWith(0, 732);
    expect(frames).toHaveLength(0);
    scroll?.cancel();
    expect(cancel).toHaveBeenCalled();
  });
});
