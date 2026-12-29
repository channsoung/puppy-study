import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

const LINE = '#94664B';
const EDGE = '#6F8FA3';
const STAR = 'M0 -10 L2.9 -3.6 L9.8 -2.9 L4.7 1.8 L6.1 8.6 L0 5 L-6.1 8.6 L-4.7 1.8 L-9.8 -2.9 L-2.9 -3.6 Z';

export function Robot() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 130 170">
      <G stroke={EDGE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={65} cy={163} rx={46} ry={6} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M65 26 V12" strokeWidth={4} />
        <Circle cx={65} cy={10} r={7} fill="#F6D98B" stroke="#B08F3E" />
        <Path d="M26 100 C8 102 8 120 14 130 M104 100 C122 102 122 120 116 130" fill="none" strokeWidth={8} />
        <Rect x={38} y={138} width={20} height={20} rx={6} fill="#8FB3C9" />
        <Rect x={72} y={138} width={20} height={20} rx={6} fill="#8FB3C9" />
        <Rect x={28} y={86} width={74} height={58} rx={16} fill="#B9D5E8" />
        <Rect x={16} y={26} width={98} height={64} rx={24} fill="#DAE8F1" />
        <Rect x={27} y={37} width={76} height={42} rx={17} fill="#51647A" />
        <G stroke="#BFE6F2" fill="none" strokeWidth={5}>
          <Path d="M42 58 Q48 49 54 58 M76 58 Q82 49 88 58" />
          <Path d="M59 66 Q65 71 71 66" strokeWidth={3.5} />
        </G>
        <Path d="M65 128 C50 118 50 104 58 104 C63 104 65 109 65 109 C65 109 67 104 72 104 C80 104 80 118 65 128 Z" fill="#F29C93" stroke="#B97C8B" />
      </G>
    </Svg>
  );
}

export function Rocket() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 140 240">
      <G stroke={LINE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Path d="M48 200 L36 230 M92 200 L104 230 M70 206 V230" strokeWidth={6} />
        <Path d="M38 134 C14 150 8 176 12 204 L44 186 Z M102 134 C126 150 132 176 128 204 L96 186 Z" fill="#E58F80" />
        <Path d="M50 198 H90 L84 212 H56 Z" fill="#A9B3BC" />
        <Path d="M70 6 C104 38 112 98 98 198 H42 C28 98 36 38 70 6 Z" fill="#FFFCF5" />
        <Path d="M70 6 C86 21 96 41 101 64 Q70 76 39 64 C44 41 54 21 70 6 Z" fill="#E58F80" />
        <Path d="M36 160 Q70 172 104 160 L101 178 Q70 189 39 178 Z" fill="#F6D98B" />
        <Circle cx={70} cy={112} r={24} fill="#8FB3C9" />
        <Circle cx={70} cy={112} r={16} fill="#DAE8F1" />
        <Path d="M61 108 q5 -8 13 -7" fill="none" stroke="#FFFFFF" strokeWidth={4} />
      </G>
    </Svg>
  );
}

export function PlanetMobile() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 160 200">
      <G stroke={LINE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Path d="M80 6 V30 M18 42 Q80 18 142 42 M18 42 V92 M80 30 V116 M142 42 V72" fill="none" />
        <Circle cx={80} cy={7} r={5} fill={LINE} />
        <Circle cx={18} cy={106} r={15} fill="#B9D5E8" stroke={EDGE} />
        <Path d="M6 102 q12 7 24 -2 M9 113 q9 4 17 -1" fill="none" stroke={EDGE} strokeWidth={2.5} />
        <Circle cx={80} cy={144} r={28} fill="#F6D98B" />
        <Path d="M54 136 Q80 146 106 134 M55 154 Q80 163 105 152" fill="none" stroke="#D9B457" strokeWidth={5} />
        <Path d="M54 134 C28 136 28 150 50 156 C76 163 122 156 130 142 C134 134 120 131 106 134" fill="none" stroke="#B58CC9" strokeWidth={6} />
        <Circle cx={142} cy={88} r={16} fill="#F2BE91" />
        <Circle cx={137} cy={84} r={3.5} fill="#D98B50" stroke="none" />
        <Circle cx={147} cy={93} r={4.5} fill="#D98B50" stroke="none" />
      </G>
    </Svg>
  );
}

export function StarRug() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 380 120">
      <Ellipse cx={190} cy={66} rx={184} ry={52} fill="#4F5C80" />
      <Ellipse cx={190} cy={58} rx={184} ry={52} fill="#6C7BA3" />
      <Ellipse cx={190} cy={58} rx={166} ry={43} fill="none" stroke="#FCE9B2" strokeWidth={3} strokeDasharray="4 12" strokeLinecap="round" />
      <G fill="#FCE9B2" strokeLinejoin="round">
        <Path d={STAR} transform="translate(92 56) scale(2 1.3)" />
        <Path d={STAR} transform="translate(290 62) scale(2.2 1.4)" />
        <Path d={STAR} transform="translate(226 34) scale(1.2 0.8)" />
        <Path d="M196 44 C166 40 146 52 152 66 C158 82 188 86 206 74 C184 76 172 68 176 58 C179 51 186 47 196 44 Z" />
        <Circle cx={250} cy={80} r={3} />
        <Circle cx={130} cy={86} r={3} />
        <Circle cx={138} cy={34} r={3} />
      </G>
    </Svg>
  );
}

export function Telescope() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 170 220">
      <G stroke={LINE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={84} cy={213} rx={62} ry={6} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M84 108 L36 210 M84 108 L132 210 M84 108 V210" strokeWidth={8} stroke="#B07D5B" />
        <Path d="M61 158 H107" strokeWidth={5} stroke="#B07D5B" />
        <G transform="rotate(-32 84 90)">
          <Rect x={2} y={78} width={24} height={24} rx={5} fill="#94664B" />
          <Rect x={22} y={72} width={66} height={36} rx={6} fill="#8F7FB8" />
          <Rect x={82} y={66} width={62} height={48} rx={8} fill="#B9A8DA" />
          <Rect x={136} y={60} width={18} height={60} rx={7} fill="#F6D98B" />
          <Path d={STAR} fill="#FCE9B2" stroke="none" transform="translate(110 90) scale(1.3)" />
        </G>
        <Circle cx={84} cy={108} r={10} fill="#F6D98B" />
      </G>
    </Svg>
  );
}

/** Drawn separately, because it stays on the floor when the rocket takes off. */
export function RocketShadow() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 140 240">
      <Ellipse cx={70} cy={232} rx={56} ry={7} fill="#514137" opacity={0.14} />
    </Svg>
  );
}
