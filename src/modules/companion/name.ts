export const MAX_NAME_LENGTH = 12;

/** Tidies a typed name. Returns null when there is nothing usable. */
export function cleanPuppyName(input: string): string | null {
  const name = [...input.trim().replace(/\s+/g, ' ')].slice(0, MAX_NAME_LENGTH).join('').trim();
  return name === '' ? null : name;
}
