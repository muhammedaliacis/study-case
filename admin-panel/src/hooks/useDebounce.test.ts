import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useDebounce } from './useDebounce';

describe('useDebounce', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns the initial value immediately without waiting', () => {
    const { result } = renderHook(() => useDebounce('initial', 400));
    expect(result.current).toBe('initial');
  });

  it('does not update the value before the delay has passed', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 400 } }
    );

    rerender({ value: 'updated', delay: 400 });

    act(() => { vi.advanceTimersByTime(399); });

    expect(result.current).toBe('initial');
  });

  it('updates the value after the delay has passed', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 400 } }
    );

    rerender({ value: 'updated', delay: 400 });

    act(() => { vi.advanceTimersByTime(400); });

    expect(result.current).toBe('updated');
  });

  it('resets the timer on rapid successive value changes', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 400 } }
    );

    rerender({ value: 'first', delay: 400 });
    act(() => { vi.advanceTimersByTime(200); });

    rerender({ value: 'second', delay: 400 });
    act(() => { vi.advanceTimersByTime(200); });

    expect(result.current).toBe('initial');

    act(() => { vi.advanceTimersByTime(200); });

    expect(result.current).toBe('second');
  });

  it('cancels the pending timer when unmounted', () => {
    const { result, rerender, unmount } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 400 } }
    );

    rerender({ value: 'updated', delay: 400 });
    unmount();

    act(() => { vi.advanceTimersByTime(400); });

    expect(result.current).toBe('initial');
  });

  it('uses 400ms as the default delay', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value),
      { initialProps: { value: 'initial' } }
    );

    rerender({ value: 'updated' });

    act(() => { vi.advanceTimersByTime(399); });
    expect(result.current).toBe('initial');

    act(() => { vi.advanceTimersByTime(1); });
    expect(result.current).toBe('updated');
  });

  it('works correctly with non-string value types', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 0, delay: 300 } }
    );

    rerender({ value: 42, delay: 300 });

    act(() => { vi.advanceTimersByTime(300); });

    expect(result.current).toBe(42);
  });

  it('respects a custom delay value', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 1000 } }
    );

    rerender({ value: 'updated', delay: 1000 });

    act(() => { vi.advanceTimersByTime(400); });
    expect(result.current).toBe('initial');

    act(() => { vi.advanceTimersByTime(600); });
    expect(result.current).toBe('updated');
  });
});
