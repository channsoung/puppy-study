import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

const LINE = '#94664B';

export function CupcakeStool() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 130 140">
      <G stroke={LINE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={65} cy={133} rx={46} ry={6} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M20 72 H110 L98 128 Q65 136 32 128 Z" fill="#B9D5E8" />
        <Path d="M38 74 L46 130 M56 74 L59 132 M74 74 L71 132 M92 74 L84 130" stroke="#6F8FA3" fill="none" />
        <Path
          d="M12 72 C4 56 16 44 28 46 C26 28 46 18 62 24 C84 14 104 28 102 46 C116 44 126 58 118 72 C108 84 22 84 12 72 Z"
          fill="#F6C3CF"
        />
        <Path d="M30 56 q10 9 22 1 M72 38 q12 6 20 -2" fill="none" stroke="#DB98A8" />
        <Circle cx={64} cy={17} r={11} fill="#E58F80" />
        <Path d="M64 7 q2 -6 9 -6" fill="none" />
        <Path d="M40 40 l5 4 M84 56 l6 -3 M58 66 l6 2 M100 62 l4 4 M26 66 l5 -3" stroke="#FFFCF5" strokeWidth={4.5} />
      </G>
    </Svg>
  );
}

export function LittleOven() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 170 210">
      <G stroke={LINE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={85} cy={203} rx={74} ry={6} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M26 186 V200 H42 V186 M128 186 V200 H144 V186" fill="#A87450" />
        <Rect x={12} y={50} width={146} height={140} rx={16} fill="#CFDCC4" />
        <Rect x={6} y={40} width={158} height={18} rx={8} fill="#FFFCF5" />
        <Path d="M36 40 V26 H84 V40 M30 26 H90" fill="#E58F80" />
        <Path d="M30 26 C32 14 88 14 90 26 Z" fill="#E58F80" />
        <Circle cx={60} cy={14} r={4} fill="#FFFCF5" />
        <G fill="#FFFCF5">
          <Circle cx={38} cy={75} r={8} />
          <Circle cx={66} cy={75} r={8} />
          <Circle cx={104} cy={75} r={8} />
          <Circle cx={132} cy={75} r={8} />
        </G>
        <Path d="M38 75 v-5 M66 75 l4 -3 M104 75 v-5 M132 75 l-4 -3" />
        <Rect x={28} y={98} width={114} height={76} rx={12} fill="#A3BA90" />
        <Rect x={42} y={114} width={86} height={46} rx={9} fill="#F2BE91" />
        <Path d="M46 148 H124" />
        <Path d="M54 147 C54 128 78 128 78 147 Z M90 147 C90 128 114 128 114 147 Z" fill="#DDA66E" />
        <Path d="M50 105 H120" strokeWidth={5} />
      </G>
    </Svg>
  );
}

export function CookieJar() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 126">
      <G stroke={LINE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={50} cy={119} rx={38} ry={5} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M20 38 C6 50 6 104 18 114 C32 120 68 120 82 114 C94 104 94 50 80 38 Z" fill="#E6F1F5" />
        <G fill="#DDA66E">
          <Circle cx={34} cy={98} r={14} />
          <Circle cx={65} cy={99} r={14} />
          <Circle cx={50} cy={78} r={14} />
        </G>
        <G fill="#7A5140" stroke="none">
          <Circle cx={30} cy={94} r={2.5} />
          <Circle cx={38} cy={101} r={2.5} />
          <Circle cx={61} cy={102} r={2.5} />
          <Circle cx={69} cy={95} r={2.5} />
          <Circle cx={46} cy={74} r={2.5} />
          <Circle cx={54} cy={81} r={2.5} />
        </G>
        <Path d="M18 58 C15 70 15 82 17 92" fill="none" stroke="#FFFFFF" strokeWidth={5} />
        <Rect x={14} y={24} width={72} height={17} rx={8} fill="#F6C3CF" />
        <Circle cx={50} cy={14} r={10} fill="#F6C3CF" />
      </G>
    </Svg>
  );
}

export function CakeStand() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 130 150">
      <G stroke={LINE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={65} cy={143} rx={40} ry={5} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M57 104 H73 L77 128 H53 Z M36 141 C36 124 94 124 94 141 Z" fill="#DAE8F1" />
        <Ellipse cx={65} cy={101} rx={58} ry={10} fill="#DAE8F1" />
        <Path d="M24 60 V94 C24 104 106 104 106 94 V60 Z" fill="#F9E3B6" />
        <Path d="M24 78 C40 86 90 86 106 78" fill="none" stroke="#E58F80" strokeWidth={5} />
        <Path
          d="M24 56 C24 44 106 44 106 56 V64 C106 74 96 74 95 66 C94 78 82 79 81 69 C80 82 66 82 66 70 C65 80 52 80 51 69 C50 78 37 77 36 66 C35 73 24 73 24 64 Z"
          fill="#FFFCF5"
        />
        <G fill="#E58F80">
          <Path d="M38 34 C48 30 54 40 45 52 C34 50 30 40 38 34 Z M62 28 C73 24 78 36 68 49 C57 46 53 34 62 28 Z M88 34 C98 32 102 42 91 53 C81 50 79 40 88 34 Z" />
        </G>
        <Path d="M40 33 l-4 -6 M41 33 l5 -6 M65 27 l-4 -7 M66 27 l5 -6 M91 33 l-4 -6 M92 33 l5 -6" stroke="#6F875F" />
      </G>
    </Svg>
  );
}

export function BakerySign() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 170 124">
      <G stroke={LINE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Path d="M85 8 L32 38 M85 8 L138 38" />
        <Circle cx={85} cy={8} r={5} fill={LINE} />
        <Rect x={9} y={41} width={156} height={80} rx={18} fill="#514137" opacity={0.13} stroke="none" />
        <Rect x={6} y={36} width={156} height={80} rx={18} fill="#A87450" />
        <Rect x={16} y={46} width={136} height={60} rx={12} fill="none" stroke="#F2D2A9" strokeDasharray="6 7" />
        <Path
          d="M46 88 C28 90 30 70 42 68 C44 54 70 48 84 50 C98 48 124 54 126 68 C138 70 140 90 122 88 C118 78 110 74 104 74 C96 78 72 78 64 74 C58 74 50 78 46 88 Z"
          fill="#EDB878"
        />
        <Path d="M62 53 C58 60 58 68 63 74 M84 50 V76 M106 53 C110 60 110 68 105 74" fill="none" />
      </G>
    </Svg>
  );
}
