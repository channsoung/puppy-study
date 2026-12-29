import Svg, { Circle, Ellipse, G } from 'react-native-svg';

import { colors } from '@/theme';

export function Logo({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Circle cx={20} cy={20} r={20} fill={colors.primary} />
      <G fill={colors.surface}>
        <Ellipse cx={20} cy={25.5} rx={7.5} ry={6} />
        <Ellipse cx={10.5} cy={18.5} rx={3} ry={4} />
        <Ellipse cx={16.5} cy={13} rx={3} ry={4} />
        <Ellipse cx={23.5} cy={13} rx={3} ry={4} />
        <Ellipse cx={29.5} cy={18.5} rx={3} ry={4} />
      </G>
    </Svg>
  );
}
