import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Calendar from '@/components/Calendar';

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 3), toFake: ['Date'] });
});

afterEach(() => {
  vi.useRealTimers();
});

const EMPTY = { start: '', end: '' };

/** Dia pelo nome acessível ("quinta-feira, 3 de dezembro de 2026"), sem pegar o 13 e o 23. */
function day(label: string) {
  return screen.getByRole('button', { name: new RegExp(`, ${label}`) });
}

describe('Calendar', () => {
  it('abre no mês de hoje, com o foco em hoje', () => {
    render(<Calendar range={EMPTY} onSelect={() => {}} />);

    expect(screen.getByText('Dezembro de 2026')).toBeInTheDocument();
    expect(day('3 de dezembro de 2026')).toHaveFocus();
    expect(day('3 de dezembro de 2026')).toHaveAttribute('aria-current', 'date');
  });

  it('marca a data escolhida e escolhe outra no clique', async () => {
    const onSelect = vi.fn();
    render(
      <Calendar
        range={{ start: '2026-12-10', end: '' }}
        focusDate="2026-12-10"
        onSelect={onSelect}
      />
    );

    expect(day('10 de dezembro')).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(day('20 de dezembro'));
    expect(onSelect).toHaveBeenCalledWith('2026-12-20');
  });

  it('anda pelo teclado e troca de mês junto', async () => {
    const onSelect = vi.fn();
    render(<Calendar range={EMPTY} focusDate="2026-12-31" onSelect={onSelect} />);

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByText('Janeiro de 2027')).toBeInTheDocument();
    expect(day('1 de janeiro de 2027')).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}{ArrowLeft}{End}{Home}');
    expect(day('3 de janeiro de 2027')).toHaveFocus();

    await userEvent.keyboard('{ArrowUp}');
    expect(day('27 de dezembro de 2026')).toHaveFocus();

    await userEvent.keyboard('{PageDown}{PageUp}{Enter}');
    expect(onSelect).toHaveBeenCalledWith('2026-12-27');

    await userEvent.keyboard('a');
    expect(day('27 de dezembro de 2026')).toHaveFocus();
  });

  it('não deixa escolher antes do mínimo e abre no mês pedido', async () => {
    render(<Calendar range={EMPTY} min="2027-02-12" focusDate="2027-02-12" onSelect={() => {}} />);

    expect(screen.getByText('Fevereiro de 2027')).toBeInTheDocument();
    expect(day('11 de fevereiro')).toBeDisabled();
    expect(day('12 de fevereiro')).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Mês anterior' })).toBeDisabled();

    await userEvent.keyboard('{ArrowLeft}');
    expect(day('12 de fevereiro')).toHaveFocus();
  });

  it('troca de mês pelos botões sem tirar o foco deles', async () => {
    render(<Calendar range={EMPTY} focusDate="2026-12-10" onSelect={() => {}} />);
    const next = screen.getByRole('button', { name: 'Próximo mês' });

    await userEvent.click(next);
    expect(screen.getByText('Janeiro de 2027')).toBeInTheDocument();
    expect(next).toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: 'Mês anterior' }));
    expect(screen.getByText('Dezembro de 2026')).toBeInTheDocument();
  });

  it('marca as pontas do intervalo e os dias entre elas, e avisa o dia sob o ponteiro', async () => {
    const onHoverDay = vi.fn();
    render(
      <Calendar
        range={{ start: '2026-12-10', end: '2026-12-20' }}
        focusDate="2026-12-10"
        onSelect={() => {}}
        onHoverDay={onHoverDay}
      />
    );

    for (const label of ['10 de dezembro', '15 de dezembro', '20 de dezembro']) {
      expect(day(label)).toHaveAttribute('aria-pressed', 'true');
    }
    expect(day('9 de dezembro')).toHaveAttribute('aria-pressed', 'false');
    expect(day('21 de dezembro')).toHaveAttribute('aria-pressed', 'false');

    await userEvent.hover(day('25 de dezembro'));
    expect(onHoverDay).toHaveBeenCalledWith('2026-12-25');
  });

  it('não passa do último dia permitido', async () => {
    render(<Calendar range={EMPTY} max="2026-12-20" focusDate="2026-12-20" onSelect={() => {}} />);

    expect(day('21 de dezembro')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Próximo mês' })).toBeDisabled();

    await userEvent.keyboard('{ArrowRight}');
    expect(day('20 de dezembro')).toHaveFocus();
  });
});
