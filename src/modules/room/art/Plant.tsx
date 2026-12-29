import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

export function Plant() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 130 190">
      <G stroke="#6F875F" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={65} cy={182} rx={44} ry={7} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M65 124 C62 90 64 60 66 40 M65 116 C52 100 42 92 34 88 M65 106 C78 90 86 82 96 78" fill="none" strokeWidth={4} />
        <Path d="M66 62 C46 44 50 14 66 4 C82 14 86 44 66 62 Z" fill="#B8C9A8" />
        <Path d="M66 56 V22" />
        <Path d="M46 94 C20 98 4 78 6 60 C28 58 46 72 46 94 Z" fill="#A3BA90" />
        <Path d="M84 86 C84 62 104 48 124 52 C126 72 108 90 84 86 Z" fill="#A3BA90" />
        <Path d="M58 116 C38 128 18 120 12 108 C26 96 48 98 58 116 Z" fill="#B8C9A8" />
        <Path d="M72 112 C76 94 98 90 116 102 C108 118 86 124 72 112 Z" fill="#B8C9A8" />
        <Path d="M30 122 H100 L90 180 H40 Z" fill="#F2BE91" stroke="#94664B" />
        <Rect x={24} y={116} width={82} height={18} rx={8} fill="#F7C6AA" stroke="#94664B" />
        <Circle cx={54} cy={154} r={3} fill="#94664B" stroke="none" />
        <Circle cx={76} cy={154} r={3} fill="#94664B" stroke="none" />
        <Path d="M60 160 q5 5 10 0" fill="none" stroke="#94664B" />
      </G>
    </Svg>
  );
}
