import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

export function Bookshelf() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 200 300">
      <G stroke="#94664B" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={100} cy={292} rx={96} ry={7} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M22 280 v10 h16 v-10 M162 280 v10 h16 v-10" fill="#D9A673" />
        <Path d="M8 284 V56 C8 -4 192 -4 192 56 V284 Z" fill="#EBC08F" />
        <Path d="M22 270 V60 C22 14 178 14 178 60 V270 Z" fill="#C99864" />
        <G strokeWidth={2.5}>
          <Rect x={32} y={58} width={17} height={44} rx={3} fill="#F7C6AA" />
          <Rect x={49} y={50} width={15} height={52} rx={3} fill="#B9D5E8" />
          <Rect x={64} y={62} width={18} height={40} rx={3} fill="#F6D98B" />
          <Circle cx={134} cy={76} r={20} fill="#B9D5E8" />
          <Path d="M124 66 q10 -8 14 4 q-2 10 -10 8 Z M140 82 q8 -4 9 3 q-5 7 -9 -3 Z" fill="#B8C9A8" stroke="none" />
          <Path d="M134 96 v6 M120 102 h28" strokeWidth={4} />
          <Rect x={34} y={134} width={15} height={46} rx={3} fill="#D6C7E8" />
          <Path d="M54 180 L66 134 L82 138 L70 180 Z" fill="#F7C6AA" />
          <Rect x={98} y={164} width={64} height={16} rx={3} fill="#B8C9A8" />
          <Rect x={104} y={149} width={54} height={15} rx={3} fill="#F6D98B" />
          <Rect x={32} y={212} width={18} height={46} rx={3} fill="#B8C9A8" />
          <Rect x={50} y={220} width={15} height={38} rx={3} fill="#F6D98B" />
          <Rect x={65} y={208} width={18} height={50} rx={3} fill="#B9D5E8" />
          <Rect x={83} y={216} width={14} height={42} rx={3} fill="#D6C7E8" />
          <Path d="M116 226 h46 l-6 32 h-34 Z" fill="#FBEFDC" />
          <Path d="M119 238 h40 M121 248 h36" stroke="#E3CBA6" />
        </G>
        <Path d="M22 102 H178 V112 H22 Z M22 180 H178 V190 H22 Z M22 258 H178 V270 H22 Z" fill="#EBC08F" />
      </G>
    </Svg>
  );
}
