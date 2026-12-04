import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import MotionProvider from '@/animations/MotionProvider';
import Toaster from '@/components/Toaster';
import { toast, toastError, useToastStore } from '@/stores/useToastStore';

function renderToaster() {
  return render(
    <MotionProvider>
      <Toaster />
    </MotionProvider>
  );
}

afterEach(() => {
  vi.useRealTimers();
});

describe('Toaster', () => {
  it('anuncia o toast e tira depois de alguns segundos', async () => {
    vi.useFakeTimers();
    renderToaster();

    act(() => toast('Despesa adicionada'));
    expect(screen.getByRole('status')).toHaveTextContent('Despesa adicionada');

    await act(() => vi.advanceTimersByTimeAsync(4000));
    expect(useToastStore.getState().toasts).toEqual([]);
  });

  it('mostra no máximo 3, tirando o mais antigo', () => {
    renderToaster();

    act(() => {
      toast('Um');
      toast('Dois');
      toast('Três');
      toastError('Quatro');
    });

    const messages = useToastStore.getState().toasts.map((item) => [item.message, item.tone]);
    expect(messages).toEqual([
      ['Dois', 'success'],
      ['Três', 'success'],
      ['Quatro', 'error'],
    ]);
    expect(screen.getByText('Quatro')).toBeInTheDocument();
  });
});
