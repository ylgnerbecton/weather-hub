import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TtlCache } from '../src/cache/ttl-cache';

describe('TtlCache', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns a stored value before it expires', () => {
    const cache = new TtlCache(60);
    cache.set('key', 42);
    expect(cache.get<number>('key')).toBe(42);
  });

  it('drops a value after the ttl elapses', () => {
    const cache = new TtlCache(1);
    cache.set('key', 'value');
    vi.advanceTimersByTime(1001);
    expect(cache.get('key')).toBeUndefined();
  });

  it('invokes the factory once for concurrent calls with the same key', async () => {
    const cache = new TtlCache(60);
    let calls = 0;
    const factory = async (): Promise<string> => {
      calls += 1;
      return 'value';
    };
    const [first, second] = await Promise.all([
      cache.getOrSet('key', factory),
      cache.getOrSet('key', factory),
    ]);
    expect(first).toBe('value');
    expect(second).toBe('value');
    expect(calls).toBe(1);
  });

  it('serves a cached value without invoking the factory again', async () => {
    const cache = new TtlCache(60);
    let calls = 0;
    const factory = async (): Promise<number> => {
      calls += 1;
      return calls;
    };
    const first = await cache.getOrSet('key', factory);
    const second = await cache.getOrSet('key', factory);
    expect(first).toBe(1);
    expect(second).toBe(1);
    expect(calls).toBe(1);
  });
});
