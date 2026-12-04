import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Button from '@/components/Button';
import EmptyState from '@/components/EmptyState';

describe('EmptyState', () => {
  it('mostra a frase e a ação', () => {
    render(
      <EmptyState
        message="Nenhuma viagem ainda. Crie a primeira e chame o grupo."
        action={<Button>Criar viagem</Button>}
      />
    );

    expect(screen.getByText(/Nenhuma viagem ainda/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Criar viagem' })).toBeInTheDocument();
  });
});
