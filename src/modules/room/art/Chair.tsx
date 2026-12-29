import Svg, { Ellipse, G, Path, Rect } from 'react-native-svg';

export function Chair() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 140 190">
      <G stroke="#94664B" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={70} cy={182} rx={60} ry={7} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M28 124 L20 180 H32 L42 124 Z M112 124 L120 180 H108 L98 124 Z" fill="#D9A673" />
        <Path d="M26 112 V44 C26 4 114 4 114 44 V112 Z" fill="#EBC08F" />
        <Path d="M42 100 V48 C42 24 98 24 98 48 V100 Z" fill="#FBEFDC" />
        <Path d="M70 76 C54 64 56 50 64 50 C68 50 70 54 70 56 C70 54 72 50 76 50 C84 50 86 64 70 76 Z" fill="#F7C6AA" stroke="none" />
        <Rect x={14} y={100} width={112} height={28} rx={14} fill="#B8C9A8" />
        <Path d="M28 110 H100" stroke="#D5E0C9" strokeWidth={5} />
      </G>
    </Svg>
  );
}
