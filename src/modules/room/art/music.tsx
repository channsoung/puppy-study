import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

const LINE = '#94664B';

export function LittlePiano() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 230 210">
      <G stroke={LINE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={115} cy={203} rx={104} ry={6} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M22 150 V200 H40 V150 M190 150 V200 H208 V150" fill="#C98F84" />
        <Rect x={20} y={24} width={190} height={164} rx={12} fill="#E3AFA5" />
        <Rect x={12} y={14} width={206} height={16} rx={7} fill="#F0C7BE" />
        <Rect x={70} y={44} width={90} height={48} rx={5} fill="#FFFCF5" />
        <Path d="M80 58 H150 M80 68 H150 M80 78 H150" stroke="#D8C6A8" strokeWidth={2} />
        <Path d="M96 74 V56 l16 -3 V71 M132 78 V60" fill="none" />
        <Circle cx={92} cy={74} r={4} fill={LINE} />
        <Circle cx={108} cy={71} r={4} fill={LINE} />
        <Circle cx={128} cy={78} r={4} fill={LINE} />
        <Rect x={8} y={108} width={214} height={44} rx={8} fill="#F0C7BE" />
        <Rect x={18} y={112} width={194} height={30} rx={3} fill="#FFFCF5" />
        <Path
          d="M42 112 V142 M66 112 V142 M90 112 V142 M115 112 V142 M139 112 V142 M163 112 V142 M188 112 V142"
          strokeWidth={2}
        />
        <Path
          d="M42 113 V129 M66 113 V129 M115 113 V129 M139 113 V129 M163 113 V129"
          stroke="#51433D"
          strokeWidth={9}
          strokeLinecap="butt"
        />
        <Path d="M104 188 h8 M118 188 h8" stroke="#D9B457" strokeWidth={6} />
      </G>
    </Svg>
  );
}

export function Guitar() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 110 230">
      <G stroke={LINE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={55} cy={223} rx={42} ry={5} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M42 8 H68 L64 40 H46 Z" fill="#A87450" />
        <Path d="M38 15 h4 M38 27 h5 M68 15 h4 M67 27 h5" strokeWidth={6} />
        <Rect x={47} y={38} width={16} height={96} fill="#C99C78" />
        <Path d="M47 58 H63 M47 76 H63 M47 94 H63" stroke="#F2D2A9" strokeWidth={2} />
        <Path
          d="M55 112 C76 102 92 116 86 136 C82 148 88 156 96 170 C106 198 84 220 55 220 C26 220 4 198 14 170 C22 156 28 148 24 136 C18 116 34 102 55 112 Z"
          fill="#F0BE7E"
        />
        <Circle cx={55} cy={158} r={15} fill="#7A5140" />
        <Rect x={38} y={190} width={34} height={8} rx={3} fill="#7A5140" />
        <Path d="M51 38 V190 M55 38 V190 M59 38 V190" stroke="#FFFCF5" strokeWidth={1.5} />
        <Path d="M26 176 C24 188 28 198 36 204" fill="none" stroke="#FFFCF5" strokeWidth={4} opacity={0.7} />
      </G>
    </Svg>
  );
}

export function Drum() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 130 122">
      <G stroke={LINE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={65} cy={114} rx={54} ry={6} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M10 44 V94 C10 118 120 118 120 94 V44 Z" fill="#8FB3C9" />
        <Path d="M10 52 L28 104 L46 62 L65 111 L84 62 L102 104 L120 52" fill="none" stroke="#FFFCF5" />
        <Path d="M10 90 V96 C10 118 120 118 120 96 V90 C120 111 10 111 10 90 Z" fill="#F6D98B" />
        <Ellipse cx={65} cy={44} rx={55} ry={18} fill="#F6D98B" />
        <Ellipse cx={65} cy={42} rx={46} ry={13} fill="#FFFCF5" />
        <Path d="M36 42 L78 12 M94 44 L56 10" stroke="#C99C78" strokeWidth={6} />
        <Circle cx={36} cy={42} r={6} fill="#F2D2A9" />
        <Circle cx={94} cy={44} r={6} fill="#F2D2A9" />
      </G>
    </Svg>
  );
}

export function MusicBox() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 124 136">
      <G stroke={LINE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={58} cy={129} rx={50} ry={5} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M14 72 L20 16 H96 L102 72 Z" fill="#D6C7E8" />
        <Path d="M25 66 L30 25 H86 L91 66 Z" fill="#F1EAF8" />
        <Path d="M58 72 V56" strokeWidth={4} />
        <Path d="M58 58 C40 50 40 32 50 32 C55 32 58 38 58 38 C58 38 61 32 66 32 C76 32 76 50 58 58 Z" fill="#F29C93" />
        <Rect x={8} y={70} width={100} height={54} rx={8} fill="#B58CC9" />
        <Path d="M20 82 H96 V112 H20 Z" fill="none" stroke="#E9DDF3" strokeDasharray="5 6" />
        <Path d="M108 98 H118 V84" fill="none" strokeWidth={4} />
        <Circle cx={118} cy={80} r={5.5} fill="#F6D98B" />
      </G>
    </Svg>
  );
}

export function RecordPlayer() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 170 160">
      <G stroke={LINE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={85} cy={153} rx={72} ry={5} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M30 122 L22 150 M140 122 L148 150" strokeWidth={8} />
        <Path d="M16 70 L30 12 H140 L154 70 Z" fill="#B8C9A8" />
        <Path d="M30 62 L41 21 H129 L140 62 Z" fill="#DFE8D6" />
        <Rect x={10} y={68} width={150} height={60} rx={12} fill="#A3BA90" />
        <Ellipse cx={74} cy={76} rx={52} ry={14} fill="#51433D" />
        <Ellipse cx={74} cy={76} rx={36} ry={9} fill="none" stroke="#7A6860" strokeWidth={2} />
        <Ellipse cx={74} cy={76} rx={16} ry={5} fill="#F2BE91" />
        <Path d="M142 60 V74 L112 84" fill="none" stroke="#D9B457" strokeWidth={5} />
        <Circle cx={36} cy={110} r={7} fill="#FFFCF5" />
        <Circle cx={58} cy={110} r={7} fill="#FFFCF5" />
        <Path d="M84 104 H144 M84 112 H144 M84 120 H144" stroke="#6F875F" />
      </G>
    </Svg>
  );
}
