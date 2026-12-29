import type { ReactNode } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

const LINE = '#94664B';
const GOLD = '#F6D98B';
const GOLD_EDGE = '#C99A3F';

/** Every trophy stands on the same wooden base, so together they look like a set. */
function Trophy({ children }: { children: ReactNode }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 130">
      <G stroke={GOLD_EDGE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={50} cy={124} rx={40} ry={5} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M43 78 H57 L61 98 H39 Z" fill={GOLD} />
        {children}
        <G stroke={LINE}>
          <Rect x={22} y={97} width={56} height={11} rx={4} fill="#C98B5E" />
          <Rect x={14} y={107} width={72} height={16} rx={5} fill="#A87450" />
          <Rect x={36} y={111} width={28} height={8} rx={2} fill={GOLD} strokeWidth={2} />
        </G>
      </G>
    </Svg>
  );
}

export const PawTrophy = () => (
  <Trophy>
    <Ellipse cx={50} cy={60} rx={25} ry={20} fill={GOLD} />
    <Ellipse cx={20} cy={37} rx={9} ry={12} fill={GOLD} />
    <Ellipse cx={39} cy={20} rx={9} ry={12} fill={GOLD} />
    <Ellipse cx={61} cy={20} rx={9} ry={12} fill={GOLD} />
    <Ellipse cx={80} cy={37} rx={9} ry={12} fill={GOLD} />
    <Path d="M36 58 Q38 48 48 46" fill="none" stroke="#FFFCF5" strokeWidth={4} />
  </Trophy>
);

export const StarTrophy = () => (
  <Trophy>
    <Path d="M50 5 L62 31 L91 34 L69 53 L76 82 L50 67 L24 82 L31 53 L9 34 L38 31 Z" fill={GOLD} />
    <Path d="M40 43 v5 M60 43 v5 M43 55 Q50 61 57 55" fill="none" stroke={LINE} />
  </Trophy>
);

export const BulbTrophy = () => (
  <Trophy>
    <Path d="M50 14 C27 14 17 32 24 48 C28 56 36 60 37 70 H63 C64 60 72 56 76 48 C83 32 73 14 50 14 Z" fill="#FFF3CF" />
    <Path d="M42 68 L38 44 L46 50 L50 42 L54 50 L62 44 L58 68" fill="none" stroke="#E9A46A" />
    <Rect x={36} y={69} width={28} height={12} rx={4} fill={GOLD} />
    <Path d="M50 6 V2 M18 14 L15 11 M82 14 L85 11 M8 38 H4 M92 38 H96" />
  </Trophy>
);

export const HourTrophy = () => (
  <Trophy>
    <Rect x={20} y={6} width={60} height={10} rx={4} fill={GOLD} />
    <Rect x={20} y={74} width={60} height={10} rx={4} fill={GOLD} />
    <Path d="M28 16 C28 36 45 38 45 45 C45 52 28 54 28 74 H72 C72 54 55 52 55 45 C55 38 72 36 72 16 Z" fill="#E6F1F5" />
    <Path
      d="M35 28 H65 C62 35 53 38 51 43 H49 C47 38 38 35 35 28 Z M34 72 C36 62 45 62 50 56 C55 62 64 62 66 72 Z"
      fill="#F2BE91"
      stroke="none"
    />
    <Path d="M50 44 V58" stroke="#F2BE91" />
  </Trophy>
);

export const HeartTrophy = () => (
  <Trophy>
    <Path d="M24 22 C6 18 6 48 28 50 M76 22 C94 18 94 48 72 50" fill="none" strokeWidth={6} />
    <Path d="M20 12 H80 C80 48 72 74 50 80 C28 74 20 48 20 12 Z" fill={GOLD} />
    <Path
      d="M50 58 C32 46 34 28 43 28 C48 28 50 34 50 34 C50 34 52 28 57 28 C66 28 68 46 50 58 Z"
      fill="#F29C93"
      stroke="#B97C8B"
    />
  </Trophy>
);

export const MountainTrophy = () => (
  <Trophy>
    <Path d="M4 82 L34 34 L46 52 L60 24 L96 82 Z" fill="#B8C9A8" stroke="#6F875F" />
    <Path
      d="M60 24 L48 48 L55 45 L61 52 L68 44 L73 45 Z M34 34 L25 48 L33 46 L41 47 Z"
      fill="#FFFCF5"
      stroke="#6F875F"
    />
    <Path d="M60 24 V3" stroke={LINE} />
    <Path d="M60 4 L80 10 L60 17 Z" fill="#E58F80" stroke={LINE} />
    <Circle cx={18} cy={18} r={8} fill={GOLD} />
  </Trophy>
);
