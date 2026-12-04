import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import TextField from '@/components/TextField';

describe('TextField', () => {
  it('liga o rótulo e a orientação ao campo', () => {
    render(<TextField label="Nome" hint="É como a turma vai ver você." />);

    const input = screen.getByRole('textbox', { name: 'Nome' });
    expect(input).toHaveAccessibleDescription('É como a turma vai ver você.');
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('troca a orientação pelo erro', () => {
    render(<TextField label="Nome" hint="Orientação" error="Informe seu nome." />);

    const input = screen.getByRole('textbox', { name: 'Nome' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Informe seu nome.');
    expect(screen.queryByText('Orientação')).not.toBeInTheDocument();
  });

  it('não descreve o campo sem orientação nem erro', () => {
    render(<TextField label="Nome" />);

    expect(screen.getByRole('textbox', { name: 'Nome' })).not.toHaveAttribute('aria-describedby');
  });
});
