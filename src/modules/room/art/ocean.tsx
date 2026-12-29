import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

const LINE = '#94664B';
const EDGE = '#6F8FA3';

export function WhalePillow() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 150 110">
      <G stroke={EDGE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={72} cy={102} rx={58} ry={6} fill="#514137" opacity={0.14} stroke="none" />
        <Path
          d="M112 60 C122 52 124 42 120 32 C112 32 106 26 104 18 C116 14 126 20 130 28 C134 20 142 18 148 22 C148 34 140 40 134 40 C136 58 130 74 118 84 Z"
          fill="#8FB3C9"
        />
        <Path
          d="M8 66 C8 38 34 28 62 28 C92 28 114 44 122 62 C124 84 100 100 64 100 C28 100 8 88 8 66 Z"
          fill="#8FB3C9"
        />
        <Path d="M12 76 C40 88 84 86 112 80 C104 94 86 100 64 100 C34 100 16 92 12 76 Z" fill="#EAF3F8" stroke="none" />
        <Circle cx={36} cy={60} r={4.5} fill="#40302A" stroke="none" />
        <Ellipse cx={26} cy={71} rx={7} ry={4.5} fill="#F7C6AA" stroke="none" />
        <Path d="M42 72 Q49 78 56 71" fill="none" stroke="#40302A" />
        <Path d="M62 22 C62 12 56 8 50 10 M62 22 C62 12 68 8 74 10" fill="none" />
      </G>
    </Svg>
  );
}

export function FishTank() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 200 210">
      <G strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={100} cy={203} rx={88} ry={6} fill="#514137" opacity={0.14} />
        <G fill="#EBC08F" stroke={LINE}>
          <Path d="M24 146 V200 H38 V146 Z M162 146 V200 H176 V146 Z" />
          <Rect x={14} y={128} width={172} height={26} rx={6} />
        </G>
        <Rect x={18} y={14} width={164} height={116} rx={14} fill="#CFE8F2" stroke={EDGE} />
        <Path d="M20 34 H180 V116 a13 13 0 0 1 -13 13 H33 a13 13 0 0 1 -13 -13 Z" fill="#A9D2E8" />
        <Path d="M20 112 Q60 98 100 110 T180 108 V116 a13 13 0 0 1 -13 13 H33 a13 13 0 0 1 -13 -13 Z" fill="#F4E1BE" />
        <Path
          d="M44 112 C34 96 52 86 42 66 M56 112 C50 100 62 94 58 82 M158 110 C168 94 150 84 160 66"
          fill="none"
          stroke="#8FAF7C"
          strokeWidth={6}
        />
        <G stroke={LINE} strokeWidth={2.5}>
          <Path d="M72 62 C84 48 104 50 110 62 C104 74 84 76 72 62 Z M72 62 l-13 -10 q4 10 0 20 Z" fill="#F2BE91" />
          <Path
            d="M146 90 C136 80 120 82 114 90 C120 100 136 100 146 90 Z M146 90 l11 -8 q-3 8 0 16 Z"
            fill="#F6C3CF"
          />
        </G>
        <Circle cx={100} cy={59} r={2.8} fill="#40302A" />
        <Circle cx={123} cy={88} r={2.6} fill="#40302A" />
        <Path d="M34 28 V60" stroke="#FFFFFF" strokeWidth={5} opacity={0.8} />
        <Rect x={12} y={8} width={176} height={16} rx={7} fill="#F2D2A9" stroke={LINE} />
      </G>
    </Svg>
  );
}

export function ShellLamp() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 120 120">
      <G stroke={LINE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={60} cy={113} rx={40} ry={5} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M34 94 H86 L92 110 H28 Z" fill="#EBC08F" />
        <Path
          d="M60 96 C40 96 10 72 8 46 C14 40 20 40 24 42 C24 28 32 20 42 24 C46 10 74 10 78 24 C88 20 96 28 96 42 C100 40 106 40 112 46 C110 72 80 96 60 96 Z"
          fill="#F8CFC4"
        />
        <Path
          d="M60 94 V20 M56 92 C46 74 40 50 42 26 M64 92 C74 74 80 50 78 26 M52 92 C36 80 26 62 24 44 M68 92 C84 80 94 62 96 44"
          fill="none"
          stroke="#DDA08F"
        />
      </G>
    </Svg>
  );
}

export function BoatPicture() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 160 126">
      <G strokeLinejoin="round" strokeLinecap="round">
        <Rect x={7} y={10} width={150} height={114} rx={12} fill="#514137" opacity={0.13} />
        <Rect x={4} y={4} width={150} height={114} rx={12} fill="#8FB3C9" stroke={EDGE} strokeWidth={3} />
        <Rect x={17} y={17} width={124} height={88} rx={6} fill="#FDEBCB" />
        <Circle cx={118} cy={38} r={10} fill="#F6D98B" />
        <Path
          d="M17 78 Q30 70 43 78 T69 78 T95 78 T121 78 T141 77 V99 a6 6 0 0 1 -6 6 H23 a6 6 0 0 1 -6 -6 Z"
          fill="#A9D2E8"
        />
        <G stroke={LINE} strokeWidth={2.5}>
          <Path d="M46 72 H108 L98 88 H56 Z" fill="#E58F80" />
          <Path d="M76 70 V28" />
          <Path d="M80 30 C96 40 102 54 103 66 H80 Z M72 36 C62 46 56 56 54 66 H72 Z" fill="#FFFCF5" />
        </G>
      </G>
    </Svg>
  );
}

export function BeachTowel() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 340 115">
      <G strokeLinejoin="round" strokeLinecap="round">
        <Path d="M46 18 H300 L330 104 H12 Z" fill="#514137" opacity={0.12} />
        <Path d="M44 10 H296 L326 96 H14 Z" fill="#FFFCF5" stroke={EDGE} strokeWidth={3} />
        <Path d="M78 11 H118 L98 95 H48 Z M158 11 H190 L192 95 H146 Z M230 11 H266 L290 95 H242 Z" fill="#A9D2E8" />
        <Path
          d="M170 30 l7 14 17 2 -13 10 4 16 -15 -8 -15 8 4 -16 -13 -10 17 -2 Z"
          fill="#F2BE91"
          stroke={LINE}
          strokeWidth={3}
        />
        <Path
          d="M18 98 l-3 10 M58 98 l-2 10 M98 98 l-1 10 M140 98 v10 M182 98 v10 M224 98 l1 10 M266 98 l2 10 M306 98 l3 10"
          stroke={EDGE}
          strokeWidth={3}
        />
      </G>
    </Svg>
  );
}
