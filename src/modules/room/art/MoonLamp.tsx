import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

export function MoonLamp() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 120 260">
      <G stroke="#94664B" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={60} cy={252} rx={44} ry={6} fill="#514137" opacity={0.14} stroke="none" />
        <Circle cx={60} cy={54} r={58} fill="#FCE9B2" opacity={0.4} stroke="none" />
        <Path d="M60 240 V96" strokeWidth={7} />
        <Path d="M26 250 C26 232 94 232 94 250 Z" fill="#EBC08F" />
        <Path d="M78 14 C46 6 18 28 20 58 C22 90 58 106 86 88 C60 84 48 66 52 46 C54 30 64 20 78 14 Z" fill="#F6D98B" />
        <Path d="M88 34 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4 Z" fill="#FFFCF5" strokeWidth={2.5} />
      </G>
    </Svg>
  );
}
