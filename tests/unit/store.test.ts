import { beforeEach, describe, expect, it } from 'vitest';
import { createStore, DEFAULT_SETTINGS, type Progress } from '../../src/core/store';

let data: Map<string, string>;
const storage = () =>
  ({
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  }) as Storage;

const store = createStore(storage);
const progress: Progress = {
  mysterySet: 'luminous',
  position: { section: 'decade', decade: 2, id: 'hailMary', occurrence: 4 },
};

beforeEach(() => {
  data = new Map();
});

it('starts with defaults and no progress', () => {
  expect(store.loadSettings()).toEqual(DEFAULT_SETTINGS);
  expect(store.loadProgress()).toBeNull();
});

it('restores what it saved', () => {
  const settings = { ...DEFAULT_SETTINGS, locale: 'id', theme: 'eink', prayerText: false, hailMaryText: false };
  store.saveSettings(settings);
  store.saveProgress(progress);
  expect(store.loadSettings()).toEqual(settings);
  expect(store.loadProgress()).toEqual(progress);
  store.saveProgress(null);
  expect(store.loadProgress()).toBeNull();
});

describe('damaged data', () => {
  it.each(['{', 'null', '7', '"x"', '[]', '{"theme":3,"locale":false}'])('%s', (raw) => {
    data.set('rosary.settings', raw);
    data.set('rosary.progress', raw);
    expect(store.loadSettings()).toEqual(DEFAULT_SETTINGS);
    expect(store.loadProgress()).toBeNull();
  });

  it('rejects an unknown mystery set', () => {
    data.set('rosary.progress', JSON.stringify({ ...progress, mysterySet: 'other' }));
    expect(store.loadProgress()).toBeNull();
  });
});

it('survives blocked storage', () => {
  const blocked = createStore(() => {
    throw new Error('SecurityError');
  });
  expect(blocked.loadSettings()).toEqual(DEFAULT_SETTINGS);
  expect(() => blocked.saveProgress(progress)).not.toThrow();
});
