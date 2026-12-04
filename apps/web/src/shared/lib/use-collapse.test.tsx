import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { COLLAPSE_CLOSE_MS, useCollapse } from './use-collapse';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

/** Simule la préférence système « réduire les animations ». */
function preferReducedMotion(reduce: boolean) {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: reduce && query.includes('prefers-reduced-motion'),
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  );
}

describe('useCollapse', () => {
  it('rend le panneau ouvert, puis le garde le temps de le replier', () => {
    vi.useFakeTimers();
    preferReducedMotion(false);
    const { result, rerender } = renderHook(({ open }) => useCollapse(open), {
      initialProps: { open: false },
    });
    expect(result.current).toEqual({ mounted: false, state: 'closed' });

    rerender({ open: true });
    expect(result.current).toEqual({ mounted: true, state: 'open' });

    rerender({ open: false });
    expect(result.current).toEqual({ mounted: true, state: 'closed' });
    act(() => vi.advanceTimersByTime(COLLAPSE_CLOSE_MS));
    expect(result.current.mounted).toBe(false);
  });

  it('rouvrir pendant le repli annule le retrait', () => {
    vi.useFakeTimers();
    preferReducedMotion(false);
    const { result, rerender } = renderHook(({ open }) => useCollapse(open), {
      initialProps: { open: true },
    });
    rerender({ open: false });
    act(() => vi.advanceTimersByTime(COLLAPSE_CLOSE_MS / 2));
    rerender({ open: true });
    act(() => vi.advanceTimersByTime(COLLAPSE_CLOSE_MS));
    expect(result.current).toEqual({ mounted: true, state: 'open' });
  });

  it('sans animation (mouvement réduit), retire le panneau tout de suite', () => {
    preferReducedMotion(true);
    const { result, rerender } = renderHook(({ open }) => useCollapse(open), {
      initialProps: { open: true },
    });
    rerender({ open: false });
    expect(result.current.mounted).toBe(false);
  });
});
