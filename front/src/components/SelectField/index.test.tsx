import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import SelectField from '@/components/SelectField';

const OPTIONS = [
  { value: 'BRL', label: 'Real' },
  { value: 'USD', label: 'Dólar' },
  { value: 'EUR', label: 'Euro' },
];

interface CurrencySelectProps {
  hint?: string;
  error?: string;
  onBlur?: () => void;
}

function CurrencySelect({ hint, error, onBlur }: CurrencySelectProps) {
  const [value, setValue] = useState('BRL');

  return (
    <>
      <SelectField
        label="Moeda"
        options={OPTIONS}
        value={value}
        onChange={setValue}
        onBlur={onBlur}
        hint={hint}
        error={error}
      />
      <button type="button">Fora</button>
    </>
  );
}

function getSelect() {
  return screen.getByRole('combobox', { name: 'Moeda' });
}

describe('SelectField', () => {
  it('abre a lista no clique e escolhe a opção', async () => {
    render(<CurrencySelect hint="Moeda da viagem." />);
    const select = getSelect();

    expect(select).toHaveTextContent('Real');
    expect(select).toHaveAccessibleDescription('Moeda da viagem.');
    expect(select).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(select);
    expect(screen.getByRole('option', { name: 'Real' })).toHaveAttribute('aria-selected', 'true');

    await userEvent.click(screen.getByRole('option', { name: 'Dólar' }));
    expect(select).toHaveTextContent('Dólar');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('funciona pelo teclado', async () => {
    render(<CurrencySelect />);
    const select = getSelect();
    select.focus();

    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('listbox', { name: 'Moeda' })).toBeInTheDocument();
    expect(select).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[0]?.id);

    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{Enter}');
    expect(select).toHaveTextContent('Euro');

    await userEvent.keyboard(' {Home}{ArrowUp} ');
    expect(select).toHaveTextContent('Real');

    await userEvent.keyboard('{Enter}{End}{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(select).toHaveTextContent('Real');
    expect(select).toHaveFocus();
  });

  it('pula para a opção pela letra, aberta ou fechada', async () => {
    render(<CurrencySelect />);
    getSelect().focus();

    await userEvent.keyboard('d');
    expect(getSelect()).toHaveTextContent('Dólar');

    await userEvent.keyboard('{ArrowUp}e{Enter}');
    expect(getSelect()).toHaveTextContent('Euro');

    await userEvent.keyboard('x');
    expect(getSelect()).toHaveTextContent('Euro');
  });

  it('fecha no clique fora e no Tab, avisando que saiu do campo', async () => {
    const onBlur = vi.fn();
    render(<CurrencySelect onBlur={onBlur} />);

    await userEvent.click(getSelect());
    await userEvent.click(screen.getByRole('button', { name: 'Fora' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    await userEvent.click(getSelect());
    await userEvent.click(getSelect());
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    await userEvent.keyboard('{ArrowDown}');
    await userEvent.tab();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(onBlur).toHaveBeenCalled();
  });

  it('marca a opção sob o ponteiro', async () => {
    render(<CurrencySelect />);
    await userEvent.click(getSelect());

    await userEvent.hover(screen.getByRole('option', { name: 'Euro' }));
    expect(getSelect()).toHaveAttribute(
      'aria-activedescendant',
      screen.getByRole('option', { name: 'Euro' }).id
    );
  });

  it('mostra o erro no lugar da orientação', () => {
    render(<CurrencySelect hint="Orientação" error="Escolha uma." />);

    expect(getSelect()).toHaveAttribute('aria-invalid', 'true');
    expect(getSelect()).toHaveAccessibleDescription('Escolha uma.');
  });

  it('mostra o texto de espera sem valor e não descreve o campo sem orientação', () => {
    render(<SelectField label="Moeda" options={OPTIONS} value="" onChange={() => {}} />);

    expect(getSelect()).toHaveTextContent('Escolher');
    expect(getSelect()).not.toHaveAttribute('aria-describedby');
  });
});
