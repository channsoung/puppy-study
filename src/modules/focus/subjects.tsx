import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme';

/** Subjects are saved with these names, so they can be changed later without redrawing anything. */
const SOFT_COLORS: Record<string, string> = {
  peach: '#FBDFCF',
  blue: '#DAE8F1',
  sage: '#DFE8D6',
  lavender: '#E9E0F3',
  yellow: '#FBEBBF',
};

const STAR =
  'M12 4 l2.4 5 5.6 0.7 -4 3.9 1 5.4 -5 -2.7 -5 2.7 1 -5.4 -4 -3.9 5.6 -0.7 Z';
const ICONS: Record<string, string> = {
  book: 'M12 6 C9 4 6 4 3 5 V18 C6 17 9 17 12 19 C15 17 18 17 21 18 V5 C18 4 15 4 12 6 Z M12 6 V19',
  math: 'M4 7 H10 M7 4 V10 M14 7 H20 M4.5 14.5 l5 5 M9.5 14.5 l-5 5 M14 15 H20 M14 19 H20',
  pencil: 'M4 20 L5 15 L16 4 L20 8 L9 19 Z M13.5 6.5 L17.5 10.5',
  page: 'M6 4 H18 V20 H6 Z M9 9 H15 M9 13 H15 M9 17 H12',
  star: STAR,
};

export const subjectColor = (color: string) => SOFT_COLORS[color] ?? colors.surface;

export function SubjectIcon({ icon, size }: { icon: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={ICONS[icon] ?? STAR}
        stroke={colors.textPrimary}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
