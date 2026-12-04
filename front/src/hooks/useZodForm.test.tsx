import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { useZodForm } from '@/hooks/useZodForm';

const schema = z.object({
  email: z.email({ message: 'Informe um e-mail válido.' }),
  limit: z.coerce.number<string>().int().min(1),
});

interface TestFormProps {
  onValid: (values: z.output<typeof schema>) => void;
}

function TestForm({ onValid }: TestFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useZodForm(schema, { defaultValues: { email: '', limit: '5' } });

  return (
    <form onSubmit={handleSubmit(onValid)}>
      <label htmlFor="email">E-mail</label>
      <input id="email" {...register('email')} />
      {errors.email && <p role="alert">{errors.email.message}</p>}
      <button type="submit">Enviar</button>
    </form>
  );
}

describe('useZodForm', () => {
  it('valida ao sair do campo, sem esperar o envio', async () => {
    render(<TestForm onValid={vi.fn()} />);

    await userEvent.type(screen.getByLabelText('E-mail'), 'ana');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    await userEvent.tab();
    expect(await screen.findByRole('alert')).toHaveTextContent('Informe um e-mail válido.');
  });

  it('entrega os valores já transformados pelo schema', async () => {
    const onValid = vi.fn();
    render(<TestForm onValid={onValid} />);

    await userEvent.type(screen.getByLabelText('E-mail'), 'ana@viajajunto.com');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar' }));

    expect(onValid).toHaveBeenCalledWith(
      { email: 'ana@viajajunto.com', limit: 5 },
      expect.anything()
    );
  });
});
