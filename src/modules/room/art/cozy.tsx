import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

const LINE = '#94664B';

export function Teddy() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 120 140">
      <G stroke={LINE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={60} cy={133} rx={46} ry={6} fill="#514137" opacity={0.14} stroke="none" />
        <Ellipse cx={60} cy={98} rx={33} ry={34} fill="#DDB594" />
        <Ellipse cx={60} cy={103} rx={19} ry={21} fill="#FFF3E2" stroke="none" />
        <Ellipse cx={24} cy={86} rx={11} ry={17} fill="#DDB594" transform="rotate(28 24 86)" />
        <Ellipse cx={96} cy={86} rx={11} ry={17} fill="#DDB594" transform="rotate(-28 96 86)" />
        <Ellipse cx={32} cy={122} rx={17} ry={13} fill="#DDB594" />
        <Ellipse cx={88} cy={122} rx={17} ry={13} fill="#DDB594" />
        <Ellipse cx={31} cy={122} rx={8} ry={6} fill="#F6B7A6" stroke="none" />
        <Ellipse cx={89} cy={122} rx={8} ry={6} fill="#F6B7A6" stroke="none" />
        <Circle cx={31} cy={19} r={13} fill="#DDB594" />
        <Circle cx={89} cy={19} r={13} fill="#DDB594" />
        <Circle cx={31} cy={20} r={6} fill="#F6B7A6" stroke="none" />
        <Circle cx={89} cy={20} r={6} fill="#F6B7A6" stroke="none" />
        <Ellipse cx={60} cy={42} rx={38} ry={34} fill="#DDB594" />
        <Ellipse cx={60} cy={53} rx={17} ry={13} fill="#FFF3E2" stroke="none" />
        <Circle cx={43} cy={38} r={4.5} fill="#40302A" stroke="none" />
        <Circle cx={77} cy={38} r={4.5} fill="#40302A" stroke="none" />
        <Ellipse cx={60} cy={48} rx={6} ry={4.5} fill="#6B4636" stroke="none" />
        <Path d="M60 52 v4 M53 57 Q60 63 67 57" fill="none" />
        <Path d="M60 79 L44 72 V88 Z M60 79 L76 72 V88 Z" fill="#B9D5E8" stroke="#6F8FA3" />
      </G>
    </Svg>
  );
}

export function FairyLights() {
  const bulbs: [number, number, string][] = [
    [30, 34, '#F6D98B'], [72, 52, '#F7C6AA'], [114, 60, '#B9D5E8'], [160, 62, '#F6D98B'],
    [206, 60, '#D6C7E8'], [248, 52, '#B8C9A8'], [290, 34, '#F6D98B'],
  ];
  return (
    <Svg width="100%" height="100%" viewBox="0 0 320 96">
      <G strokeLinecap="round" strokeLinejoin="round">
        <Path d="M8 12 Q160 92 312 12" fill="none" stroke={LINE} strokeWidth={3} />
        <Circle cx={8} cy={12} r={5} fill={LINE} />
        <Circle cx={312} cy={12} r={5} fill={LINE} />
        {bulbs.map(([x, y, color]) => (
          <G key={x}>
            <Circle cx={x} cy={y + 8} r={18} fill={color} opacity={0.35} />
            <Path d={`M${x} ${y - 6} C${x + 13} ${y + 4} ${x + 9} ${y + 20} ${x} ${y + 22} C${x - 9} ${y + 20} ${x - 13} ${y + 4} ${x} ${y - 6} Z`} fill={color} stroke={LINE} strokeWidth={2.5} />
          </G>
        ))}
      </G>
    </Svg>
  );
}

export function Beanbag() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 200 150">
      <G stroke={LINE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={100} cy={141} rx={88} ry={8} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M56 40 C70 6 124 0 142 32 C152 52 196 78 192 114 C190 140 150 142 100 142 C50 142 10 140 8 114 C6 86 46 70 56 40 Z" fill="#A994C4" />
        <Path d="M58 54 C74 78 128 76 142 48 C158 72 172 88 164 104 C146 122 56 122 36 104 C30 88 48 72 58 54 Z" fill="#C3B1DA" stroke="none" />
        <Path d="M99 12 C92 30 96 44 101 66 M36 104 C28 116 26 126 30 136 M164 104 C172 116 174 126 170 136" fill="none" stroke="#7D6690" />
        <Path d="M90 12 q9 -10 18 -1" fill="none" />
      </G>
    </Svg>
  );
}

export function BlanketBasket() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 140 130">
      <G stroke={LINE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={70} cy={123} rx={56} ry={6} fill="#514137" opacity={0.14} stroke="none" />
        <Rect x={26} y={18} width={34} height={60} rx={16} fill="#B9D5E8" />
        <Rect x={54} y={8} width={34} height={70} rx={16} fill="#F6C3CF" />
        <Rect x={82} y={20} width={34} height={60} rx={16} fill="#F6D98B" />
        <Path d="M43 28 a8 8 0 1 0 6 8 M71 19 a8 8 0 1 0 6 8 M99 31 a8 8 0 1 0 6 8" fill="none" strokeWidth={2.5} />
        <Path d="M14 56 H126 L114 120 H26 Z" fill="#EBC08F" />
        <Path d="M18 76 H122 M22 97 H118 M44 58 L48 118 M70 58 V118 M96 58 L92 118" stroke="#C99763" fill="none" />
        <Rect x={10} y={50} width={120} height={14} rx={7} fill="#F2D2A9" />
      </G>
    </Svg>
  );
}

export function PawClock() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 120 120">
      <G stroke={LINE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Circle cx={63} cy={64} r={50} fill="#514137" opacity={0.13} stroke="none" />
        <Circle cx={60} cy={59} r={50} fill="#EBC08F" />
        <Circle cx={60} cy={59} r={39} fill="#FFFCF5" />
        <G fill="#F7C6AA" stroke="none">
          <Ellipse cx={60} cy={72} rx={12} ry={9} />
          <Circle cx={46} cy={62} r={4.5} />
          <Circle cx={55} cy={56} r={4.5} />
          <Circle cx={65} cy={56} r={4.5} />
          <Circle cx={74} cy={62} r={4.5} />
        </G>
        <Path d="M60 26 v5 M60 87 v5 M27 59 h5 M88 59 h5" fill="none" />
        <Path d="M60 59 V38 M60 59 L74 66" fill="none" stroke="#514137" strokeWidth={5} />
        <Circle cx={60} cy={59} r={4} fill="#514137" stroke="none" />
      </G>
    </Svg>
  );
}
