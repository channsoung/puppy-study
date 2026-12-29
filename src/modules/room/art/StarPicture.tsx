import Svg, { G, Path, Rect } from 'react-native-svg';

export function StarPicture() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 150 130">
      <G strokeLinejoin="round" strokeLinecap="round">
        <Rect x={7} y={11} width={140} height={116} rx={12} fill="#514137" opacity={0.13} />
        <Rect x={4} y={4} width={140} height={116} rx={12} fill="#EBC08F" stroke="#94664B" strokeWidth={3} />
        <Rect x={18} y={18} width={112} height={88} rx={6} fill="#D6C7E8" />
        <Path d="M18 88 C44 66 62 74 78 84 C96 70 114 72 130 82 V100 a6 6 0 0 1 -6 6 H24 a6 6 0 0 1 -6 -6 Z" fill="#B8C9A8" />
        <Path d="M74 28 l6 14 15 2 -11 10 3 15 -13 -8 -13 8 3 -15 -11 -10 15 -2 Z" fill="#F6D98B" stroke="#D9B457" strokeWidth={2.5} />
      </G>
    </Svg>
  );
}
