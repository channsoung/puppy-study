import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { activities, poses } from '../poses';
import { PET_REACTION_MS, PuppyAvatar } from './PuppyAvatar';

jest.mock('expo-router', () => ({ useIsFocused: () => true }));
jest.mock('@/database/client', () => ({ getDatabase: jest.fn() }));

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const says = (description: string) => screen.queryByLabelText(new RegExp(`${description}$`));

test.each(activities)('draws %s', async (activity) => {
  await render(<PuppyAvatar activity={activity} size={300} />);
  expect(says(poses[activity].description)).toBeTruthy();
});

test('petting makes Coco happy, then Coco goes back to studying', async () => {
  const onPet = jest.fn();
  await render(<PuppyAvatar activity="studying" size={300} onPet={onPet} />);

  await fireEvent.press(screen.getByRole('button'));
  expect(onPet).toHaveBeenCalledTimes(1);
  expect(says('smiling')).toBeTruthy();

  await act(async () => jest.advanceTimersByTime(PET_REACTION_MS));
  expect(says('reading a book')).toBeTruthy();
});

test('petting again restarts the reaction instead of cutting it short', async () => {
  await render(<PuppyAvatar activity="idle" size={300} onPet={() => {}} />);

  await fireEvent.press(screen.getByRole('button'));
  await act(async () => jest.advanceTimersByTime(PET_REACTION_MS - 100));
  await fireEvent.press(screen.getByRole('button'));
  await act(async () => jest.advanceTimersByTime(PET_REACTION_MS - 100));
  expect(says('smiling')).toBeTruthy();

  await act(async () => jest.advanceTimersByTime(100));
  expect(says('sitting')).toBeTruthy();
});
