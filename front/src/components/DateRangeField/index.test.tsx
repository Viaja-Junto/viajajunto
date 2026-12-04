import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DateRangeField from '@/components/DateRangeField';
import type { DateRange } from '@/utils/dateRange';

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 3), toFake: ['Date'] });
});

afterEach(() => {
  vi.useRealTimers();
});

interface TripDatesProps {
  initial?: DateRange;
  errors?: { start?: string; end?: string };
  onBlur?: () => void;
}

const NO_DATES: DateRange = { start: '', end: '' };

function TripDates({ initial = NO_DATES, errors, onBlur }: TripDatesProps) {
  const [value, setValue] = useState(initial);

  return (
    <>
      <DateRangeField
        labels={{ start: 'Ida', end: 'Volta' }}
        hint="Opcional"
        value={value}
        onChange={setValue}
        onBlur={onBlur}
        errors={errors}
      />
      <button type="button">Fora</button>
    </>
  );
}

function field(name: 'Ida' | 'Volta') {
  return screen.getByRole('button', { name: new RegExp(`^${name}`) });
}

function day(label: string) {
  return screen.getByRole('button', { name: new RegExp(`, ${label}`) });
}

function calendarIsOpen() {
  return screen.queryByText('Dezembro de 2026') !== null;
}

describe('DateRangeField', () => {
  it('escolhe a ida, segue para a volta e fecha com o foco na volta', async () => {
    const onBlur = vi.fn();
    render(<TripDates onBlur={onBlur} />);

    expect(field('Ida')).toHaveAccessibleName('Ida Escolher data');
    expect(field('Ida')).toHaveAccessibleDescription('Opcional');

    await userEvent.click(field('Ida'));
    expect(field('Ida')).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(day('10 de dezembro'));

    expect(field('Ida')).toHaveAccessibleName('Ida 10 dez 2026');
    expect(field('Volta')).toHaveAttribute('aria-expanded', 'true');

    await userEvent.hover(day('15 de dezembro'));
    expect(day('12 de dezembro')).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(day('20 de dezembro'));
    expect(field('Volta')).toHaveAccessibleName('Volta 20 dez 2026');
    expect(field('Volta')).toHaveFocus();
    expect(calendarIsOpen()).toBe(false);
    expect(onBlur).toHaveBeenCalled();
  });

  it('abre a volta no mês da ida, com a faixa marcada', async () => {
    render(<TripDates initial={{ start: '2027-01-10', end: '2027-01-14' }} />);

    await userEvent.click(field('Volta'));
    expect(screen.getByText('Janeiro de 2027')).toBeInTheDocument();
    expect(day('12 de janeiro')).toHaveAttribute('aria-pressed', 'true');
  });

  it('troca de ponta clicando no outro campo e limpa as datas', async () => {
    render(<TripDates initial={{ start: '2026-12-10', end: '2026-12-20' }} />);

    await userEvent.click(field('Ida'));
    await userEvent.click(field('Volta'));
    expect(field('Volta')).toHaveAttribute('aria-expanded', 'true');
    expect(field('Ida')).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(screen.getByRole('button', { name: 'Limpar datas' }));
    expect(field('Ida')).toHaveAccessibleName('Ida Escolher data');
    expect(field('Volta')).toHaveAccessibleName('Volta Escolher data');
    expect(field('Ida')).toHaveAttribute('aria-expanded', 'true');
  });

  it('fecha no Esc, no clique fora, no próprio campo e no Tab para fora', async () => {
    render(<TripDates />);

    await userEvent.click(field('Ida'));
    await userEvent.hover(day('5 de dezembro'));
    await userEvent.unhover(screen.getByText('Dezembro de 2026'));
    await userEvent.keyboard('{Escape}');
    expect(calendarIsOpen()).toBe(false);
    expect(field('Ida')).toHaveFocus();

    await userEvent.click(field('Ida'));
    await userEvent.click(screen.getByRole('button', { name: 'Fora' }));
    expect(calendarIsOpen()).toBe(false);

    await userEvent.click(field('Ida'));
    await userEvent.click(field('Ida'));
    expect(calendarIsOpen()).toBe(false);

    await userEvent.click(field('Volta'));
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Fora' })).toHaveFocus();
    expect(calendarIsOpen()).toBe(false);
  });

  it('mostra o erro de cada ponta no lugar da orientação', () => {
    render(<TripDates errors={{ end: 'A volta não pode ser antes da ida.' }} />);

    expect(field('Ida')).toHaveAccessibleDescription('Opcional');
    expect(field('Volta')).toHaveAccessibleDescription('A volta não pode ser antes da ida.');
  });
});
