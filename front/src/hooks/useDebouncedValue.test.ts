import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useDebouncedValue', () => {
  it('só troca o valor depois do tempo parado', () => {
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 250), {
      initialProps: { value: 'g' },
    });

    rerender({ value: 'gr' });
    act(() => vi.advanceTimersByTime(200));
    rerender({ value: 'gra' });
    act(() => vi.advanceTimersByTime(200));
    expect(result.current).toBe('g');

    act(() => vi.advanceTimersByTime(50));
    expect(result.current).toBe('gra');
  });
});
