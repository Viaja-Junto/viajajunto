import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useSessionExpiry } from '@/hooks/useSessionExpiry';
import { useSessionStore } from '@/stores/useSessionStore';
import { startSession } from '@/test/session';

afterEach(() => {
  vi.useRealTimers();
});

describe('useSessionExpiry', () => {
  it('encerra a sessão quando o token vence', () => {
    vi.useFakeTimers();
    startSession(60);
    renderHook(() => useSessionExpiry());

    act(() => {
      vi.advanceTimersByTime(59_000);
    });
    expect(useSessionStore.getState().accessToken).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(1_000);
    });
    expect(useSessionStore.getState().accessToken).toBeNull();
  });

  it('não encerra na hora um token que vale mais que o limite do timer (~24,8 dias)', () => {
    vi.useFakeTimers();
    startSession(30 * 86_400);
    renderHook(() => useSessionExpiry());

    expect(vi.getTimerCount()).toBe(0);
    expect(useSessionStore.getState().accessToken).not.toBeNull();
  });

  it('não faz nada sem sessão', () => {
    vi.useFakeTimers();
    renderHook(() => useSessionExpiry());

    expect(vi.getTimerCount()).toBe(0);
  });
});
