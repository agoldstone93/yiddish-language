import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SearchEntry } from './searchIndex';

const sampleEntries: SearchEntry[] = [
  {
    id: 'geyn',
    href: '/verbs/geyn',
    yiddish: 'גיין',
    transliteration: 'geyn',
    english: ['to go'],
    searchTerms: ['גיין', 'geyn', 'to go'],
  },
];

beforeEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('useSearchIndex', () => {
  it('fetches once and caches the search index across mounts', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => sampleEntries,
    });
    vi.stubGlobal('fetch', fetchMock);

    const { useSearchIndex } = await import('./useSearchIndex');

    const first = renderHook(() => useSearchIndex());
    await waitFor(() => expect(first.result.current).toEqual(sampleEntries));

    const second = renderHook(() => useSearchIndex());
    expect(second.result.current).toEqual(sampleEntries);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith('/search-index.json');
  });

  it('handles non-ok responses gracefully and retries on a later mount', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce({ ok: true, json: async () => sampleEntries });
    vi.stubGlobal('fetch', fetchMock);

    const { useSearchIndex } = await import('./useSearchIndex');

    const first = renderHook(() => useSearchIndex());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(first.result.current).toEqual([]);

    const second = renderHook(() => useSearchIndex());
    await waitFor(() => expect(second.result.current).toEqual(sampleEntries));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('handles network errors gracefully without rejecting', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('network down'));
    vi.stubGlobal('fetch', fetchMock);

    const { useSearchIndex } = await import('./useSearchIndex');

    const { result } = renderHook(() => useSearchIndex());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(result.current).toEqual([]);
  });
});
