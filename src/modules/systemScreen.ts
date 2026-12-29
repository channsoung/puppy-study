import { Platform } from 'react-native';

let open = 0;

/**
 * Runs something that opens a system screen, such as the file picker. Android treats that as
 * leaving the app, which would lock Parent Zone before the parent has chosen a file.
 */
export async function inSystemScreen<T>(task: () => Promise<T>): Promise<T> {
  open += 1;
  try {
    return await task();
  } finally {
    open -= 1;
  }
}

/** iOS shows these screens inside the app, so there, going to the background always means leaving. */
export const isInSystemScreen = () => Platform.OS === 'android' && open > 0;
