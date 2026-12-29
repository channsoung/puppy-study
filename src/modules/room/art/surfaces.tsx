import { Circle, G, Path, Pattern, Rect } from 'react-native-svg';

import type { Floor, Wall } from '@/modules/look/options';

/** Repeating drawing for a wallpaper. Its ID includes the wallpaper, so two can be on one page. */
export const wallId = (wall: Wall) => `rb-${wall.id}`;

export function WallPattern({ wall }: { wall: Wall }) {
  const size = { stars: 92, night: 120, clouds: 190, stripes: 80, leaves: 110 }[wall.pattern];
  return (
    <Pattern id={wallId(wall)} width={size} height={size} patternUnits="userSpaceOnUse">
      {wall.pattern === 'stars' && (
        <G fill="#FFFFFF">
          <Circle cx={20} cy={22} r={3.5} opacity={0.5} />
          <Path d="M66 58 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" opacity={0.42} />
        </G>
      )}
      {wall.pattern === 'night' && (
        <G fill="#FCE9B2">
          <Path d="M30 26 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4 Z" />
          <Circle cx={88} cy={24} r={3} fill="#FFFFFF" opacity={0.8} />
          <Circle cx={64} cy={78} r={2.5} fill="#FFFFFF" opacity={0.7} />
          <Path d="M98 82 a14 14 0 1 0 8 22 a11 11 0 0 1 -8 -22 Z" opacity={0.85} />
          <Circle cx={18} cy={100} r={3} fill="#FFFFFF" opacity={0.8} />
        </G>
      )}
      {wall.pattern === 'clouds' && (
        <G fill="#FFFFFF" opacity={0.75}>
          <Path d="M24 62 c0 -16 22 -20 28 -8 c10 -11 29 -4 27 10 c12 1 12 16 0 16 H30 c-14 0 -16 -17 -6 -18 Z" />
          <Path d="M116 150 c0 -12 16 -15 21 -6 c8 -8 22 -3 20 8 c9 1 9 12 0 12 H120 c-10 0 -12 -13 -4 -14 Z" />
        </G>
      )}
      {wall.pattern === 'stripes' && (
        <G>
          <Rect x={0} y={0} width={40} height={80} fill="#F6CFC0" />
          <Rect x={58} y={0} width={4} height={80} fill="#F6CFC0" />
        </G>
      )}
      {wall.pattern === 'leaves' && (
        <G fill="none" stroke="#A3BA90" strokeWidth={3} strokeLinecap="round">
          <Path d="M20 60 C24 40 30 28 44 16 M26 42 q-14 -2 -16 -14 q14 0 16 14 M31 32 q14 2 20 -8 q-14 -4 -20 8" fill="#C4D3B0" />
          <Path d="M72 106 C76 86 82 74 96 62 M78 88 q-14 -2 -16 -14 q14 0 16 14 M83 78 q14 2 20 -8 q-14 -4 -20 8" fill="#C4D3B0" />
          <Circle cx={88} cy={24} r={4} fill="#F6C3CF" stroke="none" />
          <Circle cx={24} cy={88} r={4} fill="#F6C3CF" stroke="none" />
        </G>
      )}
    </Pattern>
  );
}

export const floorId = (floor: Floor) => `rb-${floor.id}`;

/** Planks are drawn by the room itself, because they get wider towards the front. */
export function FloorPattern({ floor }: { floor: Floor }) {
  if (floor.pattern === 'planks') return null;
  const [width, height] = { checks: [140, 90], carpet: [46, 30], meadow: [150, 100] }[floor.pattern] as [number, number];
  return (
    <Pattern id={floorId(floor)} width={width} height={height} patternUnits="userSpaceOnUse">
      {floor.pattern === 'checks' && (
        <G fill={floor.line} opacity={0.7}>
          <Rect x={0} y={0} width={70} height={45} />
          <Rect x={70} y={45} width={70} height={45} />
        </G>
      )}
      {floor.pattern === 'carpet' && (
        <Path d="M6 10 q5 -5 10 0 M29 25 q5 -5 10 0" fill="none" stroke={floor.line} strokeWidth={3} strokeLinecap="round" />
      )}
      {floor.pattern === 'meadow' && (
        <G strokeLinecap="round">
          <Path d="M20 34 q-2 -10 -7 -14 M20 34 V16 M20 34 q2 -10 7 -14 M98 84 q-2 -10 -7 -14 M98 84 V66 M98 84 q2 -10 7 -14" fill="none" stroke={floor.line} strokeWidth={3.5} />
          <G fill="#FFFCF5">
            <Circle cx={74} cy={24} r={4} />
            <Circle cx={82} cy={24} r={4} />
            <Circle cx={78} cy={20} r={4} />
            <Circle cx={78} cy={28} r={4} />
          </G>
          <Circle cx={78} cy={24} r={3} fill="#F6D98B" />
          <Circle cx={38} cy={76} r={5} fill="#F6C3CF" />
          <Circle cx={38} cy={76} r={2} fill="#FFFCF5" />
        </G>
      )}
    </Pattern>
  );
}
