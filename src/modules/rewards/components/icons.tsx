import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import { colors } from '@/theme';

export function CoinIcon({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Circle cx={14} cy={14} r={12.5} fill={colors.reward} stroke="#C99A3F" strokeWidth={2} />
      <G fill="#C99A3F">
        <Ellipse cx={14} cy={17} rx={4} ry={3.2} />
        <Circle cx={9} cy={13} r={1.7} />
        <Circle cx={12.2} cy={10} r={1.7} />
        <Circle cx={15.8} cy={10} r={1.7} />
        <Circle cx={19} cy={13} r={1.7} />
      </G>
    </Svg>
  );
}

export function PawIcon({ size, filled }: { size: number; filled: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <G fill={filled ? colors.primary : colors.surface} stroke={colors.outline} strokeWidth={1.3}>
        <Ellipse cx={14} cy={18.5} rx={6.5} ry={5.2} />
        <Ellipse cx={5.5} cy={12} rx={2.6} ry={3.4} />
        <Ellipse cx={11} cy={7} rx={2.6} ry={3.4} />
        <Ellipse cx={17} cy={7} rx={2.6} ry={3.4} />
        <Ellipse cx={22.5} cy={12} rx={2.6} ry={3.4} />
      </G>
    </Svg>
  );
}

export function BadgeIcon({ icon, size, earned }: { icon: string; size: number; earned: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Circle
        cx={24}
        cy={24}
        r={22.5}
        fill={earned ? colors.reward : colors.surface}
        stroke={earned ? '#C99A3F' : colors.disabled}
        strokeWidth={2}
        strokeDasharray={earned ? undefined : '5 4'}
      />
      <G transform="translate(12 12)">
        <Path
          d={icon}
          fill="none"
          stroke={earned ? colors.textPrimary : '#A89C90'}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
    </Svg>
  );
}
