import { describe, expect, it } from 'vitest';
import { getPopoverPosition } from '@/utils/popoverPosition';

const viewport = { width: 375, height: 700 };
const popover = { width: 300, height: 200 };

describe('getPopoverPosition', () => {
  it('abre embaixo do campo, alinhado à esquerda', () => {
    expect(
      getPopoverPosition({ anchor: { top: 100, bottom: 148, left: 16 }, popover, viewport })
    ).toEqual({ top: 154, left: 16, maxHeight: null });
  });

  it('abre em cima quando não cabe embaixo', () => {
    expect(
      getPopoverPosition({ anchor: { top: 500, bottom: 548, left: 16 }, popover, viewport })
    ).toEqual({ top: 294, left: 16, maxHeight: null });
  });

  it('sem espaço inteiro em nenhum lado, usa o maior e rola por dentro', () => {
    const tall = { width: 300, height: 600 };

    expect(
      getPopoverPosition({ anchor: { top: 300, bottom: 348, left: 16 }, popover: tall, viewport })
    ).toEqual({ top: 354, left: 16, maxHeight: 338 });
    expect(
      getPopoverPosition({ anchor: { top: 400, bottom: 448, left: 16 }, popover: tall, viewport })
    ).toEqual({ top: 8, left: 16, maxHeight: 386 });
  });

  it('não passa da lateral da tela', () => {
    expect(
      getPopoverPosition({ anchor: { top: 100, bottom: 148, left: 200 }, popover, viewport })
    ).toEqual({ top: 154, left: 67, maxHeight: null });
    expect(
      getPopoverPosition({ anchor: { top: 100, bottom: 148, left: 0 }, popover, viewport })
    ).toEqual({ top: 154, left: 8, maxHeight: null });
  });
});
