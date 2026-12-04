import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ErrorState from '@/components/ErrorState';
import { ApiError } from '@/services/api';

describe('ErrorState', () => {
  it('mostra a mensagem e tenta de novo', async () => {
    const onRetry = vi.fn();
    render(
      <ErrorState
        error={new ApiError({ status: 404, messages: ['Não encontrado'] })}
        onRetry={onRetry}
      />
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Não encontramos o que você procurou.');
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('mostra o loading no botão durante a nova tentativa', () => {
    render(<ErrorState error={new TypeError('Failed to fetch')} onRetry={vi.fn()} retrying />);

    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toHaveAttribute(
      'aria-busy',
      'true'
    );
  });

  it('não mostra o botão sem onRetry', () => {
    render(<ErrorState error={new TypeError('Failed to fetch')} />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
