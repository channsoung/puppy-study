import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

export function Desk() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 280 230">
      <G stroke="#94664B" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={140} cy={222} rx={132} ry={8} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M34 122 L26 220 H42 L54 122 Z M246 122 L254 220 H238 L226 122 Z" fill="#D9A673" />
        <Rect x={150} y={116} width={92} height={66} rx={8} fill="#F5DDBB" />
        <Path d="M150 149 H242" />
        <Circle cx={196} cy={132} r={4} fill="#94664B" />
        <Circle cx={196} cy={165} r={4} fill="#94664B" />
        <Rect x={10} y={100} width={260} height={20} rx={9} fill="#EBC08F" />
        <Path d="M206 100 h42 M227 98 L236 64 L212 40" fill="none" strokeWidth={6} />
        <Path d="M188 52 C190 26 212 16 228 24 L218 50 Z" fill="#F6D98B" />
        <Path d="M190 54 L160 98 H222 L216 50 Z" fill="#FCE9B2" opacity={0.55} stroke="none" />
        <Rect x={38} y={82} width={74} height={18} rx={4} fill="#B9D5E8" />
        <Rect x={46} y={66} width={62} height={16} rx={4} fill="#F7C6AA" />
        <Rect x={42} y={52} width={58} height={14} rx={4} fill="#B8C9A8" />
        <Path d="M128 100 v-24 h24 v24 Z" fill="#FFFCF5" />
        <Path d="M134 76 L130 52 M140 76 V46 M146 76 L152 54" strokeWidth={5} />
      </G>
    </Svg>
  );
}
