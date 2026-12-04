import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Button from '@/components/Button';

describe('Button', () => {
  it('chama o onClick', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Adicionar despesa</Button>);

    await userEvent.click(screen.getByRole('button', { name: 'Adicionar despesa' }));

    expect(onClick).toHaveBeenCalledOnce();
  });

  it('no loading fica ocupado, desabilitado e não recebe clique', async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Salvar
      </Button>
    );
    const button = screen.getByRole('button', { name: 'Salvar' });

    await userEvent.click(button);

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    // Só o spinner aparece; o texto fica no lugar, invisível, mantendo a largura e o nome.
    expect(screen.getByText('Salvar')).toHaveClass('opacity-0');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('é type="button" por padrão, para não enviar formulário sem querer', () => {
    render(<Button variant="ghost">Cancelar</Button>);

    expect(screen.getByRole('button', { name: 'Cancelar' })).toHaveAttribute('type', 'button');
    expect(screen.getByRole('button', { name: 'Cancelar' })).not.toHaveAttribute('aria-busy');
  });
});
