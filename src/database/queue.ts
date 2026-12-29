/**
 * Runs changes one after another. SQLite allows one transaction at a time, and a quick double tap
 * must not mix two changes.
 */
let queue: Promise<unknown> = Promise.resolve();

export function inOrder<T>(task: () => Promise<T>): Promise<T> {
  const result = queue.then(task);
  queue = result.catch(() => undefined);
  return result;
}
