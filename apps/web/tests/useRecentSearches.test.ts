import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useRecentSearches } from '../src/hooks/useRecentSearches';
import type { ILocationCandidate } from '../src/types/location';

function makeLocation(id: string): ILocationCandidate {
  return {
    id,
    name: `City ${id}`,
    state: null,
    country: 'US',
    lat: 1,
    lon: 2,
    label: `City ${id}`,
  };
}

describe('useRecentSearches', () => {
  it('adds new searches to the front and dedupes by id', () => {
    const { result } = renderHook(() => useRecentSearches());
    act(() => {
      result.current.addRecentSearch(makeLocation('a'));
    });
    act(() => {
      result.current.addRecentSearch(makeLocation('b'));
    });
    act(() => {
      result.current.addRecentSearch(makeLocation('a'));
    });
    expect(result.current.recentSearches.map((item) => item.id)).toEqual(['a', 'b']);
  });

  it('caps the list at the configured maximum', () => {
    const { result } = renderHook(() => useRecentSearches());
    act(() => {
      for (let index = 0; index < 7; index += 1) {
        result.current.addRecentSearch(makeLocation(String(index)));
      }
    });
    expect(result.current.recentSearches).toHaveLength(5);
  });

  it('persists across hook instances through localStorage', () => {
    const first = renderHook(() => useRecentSearches());
    act(() => {
      first.result.current.addRecentSearch(makeLocation('x'));
    });
    const second = renderHook(() => useRecentSearches());
    expect(second.result.current.recentSearches.map((item) => item.id)).toContain('x');
  });

  it('clears the list', () => {
    const { result } = renderHook(() => useRecentSearches());
    act(() => {
      result.current.addRecentSearch(makeLocation('a'));
    });
    act(() => {
      result.current.clearRecentSearches();
    });
    expect(result.current.recentSearches).toHaveLength(0);
  });
});
