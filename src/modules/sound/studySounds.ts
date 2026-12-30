/** Never change or reuse an ID, because it is saved. */
export const STUDY_SOUNDS = [
  { id: 'off', name: 'Off' },
  { id: 'rain', name: 'Rain' },
  { id: 'waves', name: 'Waves' },
  { id: 'wind', name: 'Wind' },
] as const;

export type StudySound = (typeof STUDY_SOUNDS)[number]['id'];

/** A backup from a newer version could name a sound this one does not have. */
export const readStudySound = (id: string): StudySound => STUDY_SOUNDS.find((sound) => sound.id === id)?.id ?? 'off';
