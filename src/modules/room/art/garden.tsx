import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

const LINE = '#94664B';
const LEAF = '#6F875F';

export function Sunflower() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 120 210">
      <G strokeLinejoin="round" strokeLinecap="round" strokeWidth={3}>
        <Ellipse cx={60} cy={203} rx={40} ry={6} fill="#514137" opacity={0.14} />
        <Path d="M60 150 C58 120 62 100 60 74" fill="none" stroke={LEAF} strokeWidth={6} />
        <Path d="M60 124 C40 126 24 116 18 98 C40 96 56 106 60 124 Z M60 112 C78 112 94 102 100 84 C80 82 64 92 60 112 Z" fill="#B8C9A8" stroke={LEAF} />
        <G fill="#F6D06F" stroke="#B08F3E" strokeWidth={2.5}>
          {Array.from({ length: 12 }, (_, index) => (
            <Ellipse key={index} cx={60} cy={20} rx={9} ry={17} transform={`rotate(${index * 30} 60 52)`} />
          ))}
        </G>
        <Circle cx={60} cy={52} r={22} fill="#A87450" stroke={LINE} />
        <Circle cx={52} cy={49} r={3} fill="#40302A" />
        <Circle cx={68} cy={49} r={3} fill="#40302A" />
        <Path d="M53 57 Q60 64 67 57" fill="none" stroke="#40302A" />
        <Path d="M28 152 H92 L84 201 H36 Z" fill="#B9D5E8" stroke="#6F8FA3" />
        <Rect x={22} y={144} width={76} height={16} rx={7} fill="#DAE8F1" stroke="#6F8FA3" />
      </G>
    </Svg>
  );
}

export function WateringCan() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 140 110">
      <G stroke="#6F8FA3" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={74} cy={103} rx={48} ry={6} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M96 46 C124 34 136 58 128 74 C122 86 110 86 98 84" fill="none" strokeWidth={8} />
        <Path d="M54 80 L22 38 L31 31 L62 56 Z" fill="#B9D5E8" />
        <Path d="M12 42 L34 22 L38 28 L18 48 Z" fill="#DAE8F1" />
        <Path d="M50 40 H100 L106 96 C106 102 44 102 44 96 Z" fill="#B9D5E8" />
        <Ellipse cx={75} cy={40} rx={26} ry={8} fill="#DAE8F1" />
        <Path d="M58 34 C60 6 90 6 92 34" fill="none" strokeWidth={6} />
        <G fill="#FFFCF5" stroke="none">
          {[0, 72, 144, 216, 288].map((turn) => (
            <Circle key={turn} cx={75} cy={65} r={6} transform={`rotate(${turn} 75 73)`} />
          ))}
        </G>
        <Circle cx={75} cy={73} r={5} fill="#F6D98B" stroke="none" />
      </G>
    </Svg>
  );
}

const Butterfly = ({ x, y, color, turn }: { x: number; y: number; color: string; turn: number }) => (
  <G transform={`translate(${x} ${y}) rotate(${turn})`}>
    <Path d="M0 0 C-6 -18 -28 -20 -25 -3 C-24 5 -10 6 0 2 C-12 6 -18 18 -9 20 C-3 21 0 10 0 4 C0 10 3 21 9 20 C18 18 12 6 0 2 C10 6 24 5 25 -3 C28 -20 6 -18 0 0 Z" fill={color} stroke={LINE} strokeWidth={2.5} />
    <Path d="M0 -6 V14 M0 -6 q-3 -7 -7 -8 M0 -6 q3 -7 7 -8" fill="none" stroke={LINE} strokeWidth={3} />
  </G>
);

export function ButterflyPicture() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 160 124">
      <G strokeLinejoin="round" strokeLinecap="round">
        <Rect x={7} y={10} width={150} height={112} rx={12} fill="#514137" opacity={0.13} />
        <Rect x={4} y={4} width={150} height={112} rx={12} fill="#B8C9A8" stroke={LEAF} strokeWidth={3} />
        <Rect x={17} y={17} width={124} height={86} rx={6} fill="#FFF8EC" />
        <Butterfly x={56} y={50} color="#F6C3CF" turn={-12} />
        <Butterfly x={108} y={70} color="#B9D5E8" turn={16} />
        <Path d="M80 30 q14 -4 18 6 M30 84 q10 6 22 0" fill="none" stroke="#D8C6A8" strokeWidth={2.5} strokeDasharray="3 6" />
      </G>
    </Svg>
  );
}

export function MushroomStool() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 140 140">
      <G stroke={LINE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={70} cy={132} rx={46} ry={7} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M46 66 C50 96 40 112 38 124 C46 134 94 134 102 124 C100 112 90 96 94 66 Z" fill="#FFF3E2" />
        <Path d="M8 66 C8 26 36 8 70 8 C104 8 132 26 132 66 C132 80 104 84 70 84 C36 84 8 80 8 66 Z" fill="#E58F80" />
        <G fill="#FFFCF5" stroke="none">
          <Ellipse cx={46} cy={36} rx={12} ry={9} />
          <Ellipse cx={88} cy={28} rx={9} ry={7} />
          <Ellipse cx={104} cy={56} rx={12} ry={9} />
          <Ellipse cx={66} cy={60} rx={10} ry={7} />
          <Ellipse cx={24} cy={62} rx={7} ry={6} />
        </G>
        <Path d="M58 100 v4 M82 100 v4 M65 109 Q70 113 75 109" fill="none" />
      </G>
    </Svg>
  );
}

export function LittlePond() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 360 120">
      <G strokeLinejoin="round" strokeLinecap="round">
        <Path d="M30 66 C20 26 90 8 170 12 C260 4 342 24 340 62 C342 104 262 112 180 110 C96 116 34 104 30 66 Z" fill="#CBB99B" stroke={LINE} strokeWidth={3} />
        <Path d="M48 64 C44 34 100 22 172 24 C250 18 324 34 322 62 C322 92 252 98 180 97 C104 101 50 94 48 64 Z" fill="#A9D2E8" stroke="#6F8FA3" strokeWidth={3} />
        <Path d="M90 46 q18 -7 36 0 M214 82 q18 -7 36 0 M250 42 q12 -5 24 0" fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.8} />
        <Path d="M124 72 a28 11 0 1 0 28 -10 L128 68 Z" fill="#B8C9A8" stroke={LEAF} strokeWidth={3} />
        <Path d="M262 62 a22 9 0 1 0 22 -8 L265 58 Z" fill="#B8C9A8" stroke={LEAF} strokeWidth={3} />
        <Path d="M116 66 q-10 -14 0 -20 q8 8 6 18 q10 -12 18 -4 q-4 12 -16 12 Z" fill="#F6C3CF" stroke={LINE} strokeWidth={2.5} />
        <Path d="M190 54 C202 42 220 44 226 54 C220 64 202 66 190 54 Z M190 54 l-11 -9 q3 9 0 18 Z" fill="#F2BE91" stroke={LINE} strokeWidth={2.5} />
        <Circle cx={216} cy={52} r={2.5} fill="#40302A" />
      </G>
    </Svg>
  );
}
