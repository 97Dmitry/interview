import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { queryCommitDelay, useQueryDraft } from './use-query-draft';

describe('useQueryDraft', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the typed value immediately and commits it once typing settles', () => {
    const commit = vi.fn<(value: string) => void>();
    const { result } = renderHook(() => useQueryDraft('', commit));

    act(() => {
      result.current[1]('ev');
    });
    act(() => {
      result.current[1]('event');
    });

    expect(result.current[0]).toBe('event');
    expect(commit).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(queryCommitDelay);
    });

    expect(commit).toHaveBeenCalledExactlyOnceWith('event');
  });

  it('adopts the value when the URL changes from the outside', () => {
    const commit = vi.fn<(value: string) => void>();
    const { rerender, result } = renderHook(({ urlQuery }) => useQueryDraft(urlQuery, commit), {
      initialProps: { urlQuery: '' },
    });

    rerender({ urlQuery: 'from history' });

    expect(result.current[0]).toBe('from history');
    expect(commit).not.toHaveBeenCalled();
  });

  it('keeps characters typed while its own commit was still pending', () => {
    const commit = vi.fn<(value: string) => void>();
    const { rerender, result } = renderHook(({ urlQuery }) => useQueryDraft(urlQuery, commit), {
      initialProps: { urlQuery: '' },
    });

    act(() => {
      result.current[1]('even');
    });
    act(() => {
      vi.advanceTimersByTime(queryCommitDelay);
    });

    // The reader kept typing while the write to the URL was still pending.
    act(() => {
      result.current[1]('event');
    });
    rerender({ urlQuery: 'even' });

    expect(result.current[0]).toBe('event');
    act(() => {
      vi.advanceTimersByTime(queryCommitDelay);
    });
    expect(commit).toHaveBeenLastCalledWith('event');
  });

  it('cancels a pending write when history replaces the draft or the topic unmounts', () => {
    const commit = vi.fn<(value: string) => void>();
    const { rerender, result, unmount } = renderHook(
      ({ urlQuery }) => useQueryDraft(urlQuery, commit),
      {
        initialProps: { urlQuery: 'first' },
      },
    );
    act(() => {
      result.current[1]('second');
    });
    rerender({ urlQuery: 'from history' });
    act(() => {
      vi.advanceTimersByTime(queryCommitDelay);
    });
    expect(result.current[0]).toBe('from history');
    act(() => {
      result.current[1]('pending');
    });
    unmount();
    act(() => {
      vi.advanceTimersByTime(queryCommitDelay);
    });
    expect(commit).not.toHaveBeenCalled();
  });
});
