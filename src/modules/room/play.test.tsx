import { act, renderHook } from '@testing-library/react-native';

import { CATALOG, findItem } from './catalog';
import { getMotion } from './components/useItemMotion';
import { NAP_MS, useRoomPlay } from './components/useRoomPlay';

jest.mock('@/database/client', () => ({ getDatabase: jest.fn() }));

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const item = (id: string) => findItem(id)!;

test('every item does something when tapped', () => {
  for (const each of CATALOG) {
    const reacts = getMotion(each) ?? each.floats ?? each.sound ?? each.glow ?? each.NapFront;
    // Rugs lie still under everything, and only talk.
    if (each.zone !== 'rug') expect(reacts).toBeTruthy();
    expect(each.line.length).toBeGreaterThan(0);
  }
});

test('a lamp switches on and off without changing the others', async () => {
  const { result } = await renderHook(() => useRoomPlay());
  await act(async () => result.current.use(item('lamp')));
  await act(async () => result.current.use(item('lights')));
  expect(result.current.lit).toEqual(['lamp', 'lights']);
  await act(async () => result.current.use(item('lamp')));
  expect(result.current.lit).toEqual(['lights']);
});

test('Coco naps in the bed, then gets up alone, or when woken', async () => {
  const { result } = await renderHook(() => useRoomPlay());
  const tapBed = () => act(async () => result.current.use(item('bed')));

  await tapBed();
  expect(result.current.napIn).toBe('bed');
  await act(async () => jest.advanceTimersByTime(NAP_MS));
  expect(result.current.napIn).toBeNull();

  await tapBed();
  await tapBed();
  expect(result.current.napIn).toBeNull();

  // Waking stops the old timer, so the next nap is a full one.
  await tapBed();
  await act(async () => jest.advanceTimersByTime(NAP_MS - 10));
  await act(async () => result.current.wake());
  await tapBed();
  await act(async () => jest.advanceTimersByTime(20));
  expect(result.current.napIn).toBe('bed');
});
