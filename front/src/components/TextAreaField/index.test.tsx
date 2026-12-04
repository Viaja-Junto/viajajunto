import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import TextAreaField from '@/components/TextAreaField';

describe('TextAreaField', () => {
  it('liga o rótulo e a orientação, e mostra o erro no lugar dela', async () => {
    const { rerender } = render(<TextAreaField label="Descrição" hint="Opcional" />);
    const field = screen.getByRole('textbox', { name: 'Descrição' });

    expect(field).toHaveAccessibleDescription('Opcional');
    await userEvent.type(field, 'Serra gaúcha');
    expect(field).toHaveValue('Serra gaúcha');

    rerender(<TextAreaField label="Descrição" hint="Opcional" error="Muito longa." />);
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveAccessibleDescription('Muito longa.');
  });

  it('não descreve o campo sem orientação', () => {
    render(<TextAreaField label="Descrição" />);
    expect(screen.getByRole('textbox', { name: 'Descrição' })).not.toHaveAttribute(
      'aria-describedby'
    );
  });
});
