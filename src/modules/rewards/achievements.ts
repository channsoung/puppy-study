export interface StudyStats {
  sessions: number;
  minutes: number;
  subjects: number;
  /** Whether the day being rewarded reached the daily goal. */
  goalReached: boolean;
}

export interface Achievement {
  id: string;
  name: string;
  how: string;
  /** Drawn on a 24 × 24 canvas. */
  icon: string;
  isEarned: (stats: StudyStats) => boolean;
}

/** Badges reward effort only. None depend on streaks, and none can be lost. Never reuse an ID. */
export const ACHIEVEMENTS: readonly Achievement[] = [
  {
    id: 'first-session',
    name: 'First steps',
    how: 'Finish one session',
    icon: 'M6 21 V4 M6 5 H18 L15 9 L18 13 H6',
    isEarned: ({ sessions }) => sessions >= 1,
  },
  {
    id: 'first-goal',
    name: 'Goal reached',
    how: 'Reach your goal for a day',
    icon: 'M12 4 l2.4 5 5.6 0.7 -4 3.9 1 5.4 -5 -2.7 -5 2.7 1 -5.4 -4 -3.9 5.6 -0.7 Z',
    isEarned: ({ goalReached }) => goalReached,
  },
  {
    id: 'three-subjects',
    name: 'Curious mind',
    how: 'Study three subjects',
    icon: 'M9 18 H15 M10 21 H14 M9 15 C6 13 6 10 6 9 A6 6 0 0 1 18 9 C18 10 18 13 15 15 Z',
    isEarned: ({ subjects }) => subjects >= 3,
  },
  {
    id: 'one-hour',
    name: 'One whole hour',
    how: 'Study 60 minutes in all',
    icon: 'M12 3 A9 9 0 1 0 12 21 A9 9 0 1 0 12 3 Z M12 7 V12 L15.5 14',
    isEarned: ({ minutes }) => minutes >= 60,
  },
  {
    id: 'ten-sessions',
    name: 'Good company',
    how: 'Finish ten sessions',
    icon: 'M12 20 C5 15 3 12 3 8.5 A4.5 4.5 0 0 1 12 7 A4.5 4.5 0 0 1 21 8.5 C21 12 19 15 12 20 Z',
    isEarned: ({ sessions }) => sessions >= 10,
  },
  {
    id: 'five-hours',
    name: 'Mountain climber',
    how: 'Study 5 hours in all',
    icon: 'M2 19 L9 6 L13 13 L15.5 9.5 L22 19 Z M7 10 L9 12 L11 10',
    isEarned: ({ minutes }) => minutes >= 300,
  },
];
