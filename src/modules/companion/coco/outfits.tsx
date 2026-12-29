import type { ComponentType } from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

/** Everything Coco can wear, on Coco's canvas. Hats may rise above it, up to y −60. */

const LINE = '#94664B';
const STAR = 'M0 -10 L2.9 -3.6 L9.8 -2.9 L4.7 1.8 L6.1 8.6 L0 5 L-6.1 8.6 L-4.7 1.8 L-9.8 -2.9 L-2.9 -3.6 Z';

const PartyHat = () => (
  <G>
    <Path d="M90 54 L117 -18 Q120 -23 123 -18 L150 54 Q120 66 90 54 Z" fill="#F6C3CF" stroke={LINE} strokeWidth={3} />
    <Path d="M97 36 Q120 48 143 36 L138 23 Q120 32 102 23 Z M107 9 Q120 16 133 9 L128 -4 Q120 0 112 -4 Z" fill="#F6D98B" />
    <Path d="M90 54 L117 -18 Q120 -23 123 -18 L150 54 Q120 66 90 54 Z" fill="none" stroke={LINE} strokeWidth={3} />
    <Circle cx={120} cy={-24} r={11} fill="#FFFCF5" stroke={LINE} strokeWidth={3} />
  </G>
);

const Beanie = () => (
  <G>
    <Circle cx={120} cy={-4} r={13} fill="#FFFCF5" stroke={LINE} strokeWidth={3} />
    <Path d="M76 60 C74 22 96 8 120 8 C144 8 166 22 164 60 Z" fill="#8FB3C9" stroke={LINE} strokeWidth={3} />
    <Path d="M96 50 C94 32 100 20 108 12 M120 50 V11 M144 50 C146 32 140 20 132 12" fill="none" stroke="#6F8FA3" strokeWidth={3} />
    <Path d="M72 54 Q120 38 168 54 C173 57 173 70 167 72 Q120 56 73 72 C67 70 67 57 72 54 Z" fill="#DAE8F1" stroke={LINE} strokeWidth={3} />
  </G>
);

function Flower({ x, y, color, size = 1 }: { x: number; y: number; color: string; size?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${size})`}>
      {[0, 72, 144, 216, 288].map((turn) => (
        <Circle key={turn} cx={0} cy={-8} r={6.5} fill={color} stroke={LINE} strokeWidth={2} transform={`rotate(${turn})`} />
      ))}
      <Circle r={5} fill="#F6D98B" stroke={LINE} strokeWidth={2} />
    </G>
  );
}

const FlowerCrown = () => (
  <G>
    <Path d="M66 68 Q120 24 174 68" fill="none" stroke="#6F875F" strokeWidth={6} />
    <Path d="M78 52 q-14 -2 -16 -14 q14 0 16 14 Z M162 52 q14 -2 16 -14 q-14 0 -16 14 Z M106 40 q-6 -10 2 -18 q8 8 -2 18 Z M136 40 q6 -10 -2 -18 q-8 8 2 18 Z" fill="#B8C9A8" stroke="#6F875F" strokeWidth={2} />
    <Flower x={70} y={64} color="#F6C3CF" size={0.9} />
    <Flower x={93} y={49} color="#FFFCF5" />
    <Flower x={120} y={43} color="#F6C3CF" size={1.25} />
    <Flower x={147} y={49} color="#FFFCF5" />
    <Flower x={170} y={64} color="#F6C3CF" size={0.9} />
  </G>
);

const WizardHat = () => (
  <G>
    <Path d="M84 52 C96 20 104 -6 118 -34 C122 -46 142 -52 154 -40 C142 -40 137 -34 138 -26 C142 4 150 30 156 52 Z" fill="#8F7FB8" stroke={LINE} strokeWidth={3} />
    <Path d="M80 53 Q120 66 160 53 L155 38 Q120 50 86 38 Z" fill="#F6D98B" stroke={LINE} strokeWidth={2.5} />
    <Ellipse cx={120} cy={56} rx={70} ry={11} fill="#8F7FB8" stroke={LINE} strokeWidth={3} />
    <Path d="M80 52 Q120 63 160 52" fill="none" stroke="#F6D98B" strokeWidth={6} />
    <Path d={STAR} fill="#F6D98B" transform="translate(122 16) scale(1.1)" />
    <Circle cx={126} cy={-14} r={3.5} fill="#FFFCF5" />
    <Circle cx={104} cy={28} r={3} fill="#FFFCF5" />
    <Circle cx={140} cy={26} r={3} fill="#FFFCF5" />
  </G>
);

const RoundGlasses = () => (
  <G stroke="#A0524A" strokeWidth={4.5}>
    <Circle cx={82} cy={114} r={22} fill="#FFFFFF" fillOpacity={0.16} />
    <Circle cx={158} cy={114} r={22} fill="#FFFFFF" fillOpacity={0.16} />
    <Path d="M104 111 Q120 103 136 111" fill="none" />
  </G>
);

const StarGlasses = () => (
  <G stroke="#C99A2E" strokeWidth={1.7} strokeLinejoin="round">
    <Path d={STAR} fill="#FCE9B2" fillOpacity={0.12} transform="translate(80 113) scale(3)" />
    <Path d={STAR} fill="#FCE9B2" fillOpacity={0.12} transform="translate(160 113) scale(3)" />
    <Path d="M108 106 Q120 99 132 106" fill="none" strokeWidth={5} />
  </G>
);

const COLLAR = 'M70 160 C90 184 150 184 170 160 L172 172 C152 196 88 196 68 172 Z';

const BowTie = () => (
  <G stroke={LINE} strokeWidth={3}>
    <Path d={COLLAR} fill="#FFFCF5" />
    <Path d="M120 190 C106 176 92 174 86 178 C82 188 82 200 87 208 C96 210 108 206 120 194 C132 206 144 210 153 208 C158 200 158 188 154 178 C148 174 134 176 120 190 Z" fill="#E58F80" />
    <Rect x={112} y={182} width={16} height={20} rx={6} fill="#D67463" />
  </G>
);

const Scarf = () => (
  <G stroke={LINE} strokeWidth={3}>
    <Path d="M140 180 L166 176 C172 196 174 214 172 234 L146 236 C148 216 146 198 140 180 Z" fill="#E58F80" />
    <Path d="M146 205 L172 202 M147 219 L173 216" stroke="#FFFCF5" strokeWidth={5} />
    <Path d="M66 156 C88 180 152 180 174 156 C180 164 180 176 174 182 C150 204 90 204 66 182 C60 176 60 164 66 156 Z" fill="#E58F80" />
    <Path d="M88 173 L84 193 M112 179 L111 199 M138 178 L141 197" stroke="#FFFCF5" strokeWidth={5} fill="none" />
  </G>
);

/** Matches the IDs in `look/options.ts`. `box` is the part of the canvas to show in Collection. */
export const OUTFITS: Record<string, { Art: ComponentType; box: string }> = {
  'hat-party': { Art: PartyHat, box: '70 -42 100 110' },
  'hat-beanie': { Art: Beanie, box: '60 -24 120 104' },
  'hat-flowers': { Art: FlowerCrown, box: '52 14 136 72' },
  'hat-wizard': { Art: WizardHat, box: '44 -58 152 132' },
  'glasses-round': { Art: RoundGlasses, box: '54 84 132 60' },
  'glasses-star': { Art: StarGlasses, box: '46 78 148 66' },
  'neck-bow': { Art: BowTie, box: '62 152 116 64' },
  'neck-scarf': { Art: Scarf, box: '54 148 132 96' },
};
