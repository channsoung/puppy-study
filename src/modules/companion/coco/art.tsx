import { memo, type PropsWithChildren } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import type { BandanaColor, Coat } from '@/modules/look/options';

import type { Pose } from '../poses';
import { OUTFITS } from './outfits';

/** Coco is drawn on this canvas. All coordinates and pivot points use it. */
export const CANVAS = { width: 240, height: 270 } as const;

/** Drawing units above the canvas that hats can use. */
export const HAT_ROOM = 60;

const LINE = '#94664B';
const EYE = '#40302A';
const EAR = '#F6B7A6';
const BLUSH = '#F7C6AA';
const WHITE = '#FFFFFF';

interface Furry {
  coat: Coat;
}

/** One see-through sheet of the drawing. Sheets stack so each can move on its own. */
function Sheet({ children }: PropsWithChildren) {
  return (
    <Svg style={StyleSheet.absoluteFill} viewBox={`0 0 ${CANVAS.width} ${CANVAS.height}`}>
      <G strokeLinecap="round" strokeLinejoin="round">
        {children}
      </G>
    </Svg>
  );
}

/** Something Coco wears. The sheet is taller than the others, so hats are not cut off. */
export const Outfit = memo(function Outfit({ id }: { id: string }) {
  const Art = OUTFITS[id]?.Art;
  if (!Art) return null;
  return (
    <Svg style={styles.tall} viewBox={`0 -${HAT_ROOM} ${CANVAS.width} ${CANVAS.height + HAT_ROOM}`}>
      <G strokeLinecap="round" strokeLinejoin="round">
        <Art />
      </G>
    </Svg>
  );
});

export const Shadow = memo(function Shadow() {
  return (
    <Sheet>
      <Ellipse cx={120} cy={258} rx={92} ry={11} fill="#514137" opacity={0.13} />
    </Sheet>
  );
});

export const Tail = memo(function Tail({ coat }: Furry) {
  return (
    <Sheet>
      <Path d="M166 232 C182 236 206 226 208 204 C209 192 198 186 191 194 C184 204 178 212 164 212 Z" fill={coat.fur} stroke={LINE} strokeWidth={3} />
      <Path d="M208 204 C209 192 198 186 191 194 C188 199 190 203 195 202 C196 208 203 210 208 204 Z" fill={coat.cream} stroke={LINE} strokeWidth={2.5} />
    </Sheet>
  );
});

export const Body = memo(function Body({ coat, frontLegs }: Furry & { frontLegs: boolean }) {
  return (
    <Sheet>
      <Path d="M74 158 C54 190 46 246 74 254 L166 254 C194 246 186 190 166 158 Z" fill={coat.fur} stroke={LINE} strokeWidth={3} />
      <Path d="M170 176 C186 206 188 246 166 253 L150 253 C172 238 174 204 162 174 Z" fill={coat.shade} opacity={0.45} />
      <Path d="M88 166 C82 186 86 196 90 200 C90 210 95 214 99 215 C101 226 110 232 120 238 C130 232 139 226 141 215 C145 214 150 210 150 200 C154 196 158 186 152 166 Z" fill={coat.cream} />
      <Ellipse cx={70} cy={250} rx={24} ry={12} fill={coat.cream} stroke={LINE} strokeWidth={3} />
      <Ellipse cx={170} cy={250} rx={24} ry={12} fill={coat.cream} stroke={LINE} strokeWidth={3} />
      <Path d="M62 247 v7 M71 248 v7 M169 248 v7 M178 247 v7" stroke={LINE} strokeWidth={2} fill="none" />
      {frontLegs && (
        <G>
          <Path d="M94 204 C90 222 90 240 93 250 C97 258 113 258 116 250 L117 214" fill={coat.cream} stroke={LINE} strokeWidth={3} />
          <Path d="M146 204 C150 222 150 240 147 250 C143 258 127 258 124 250 L123 214" fill={coat.cream} stroke={LINE} strokeWidth={3} />
          <Path d="M101 249 v5 M108 249 v5 M132 249 v5 M139 249 v5" stroke={LINE} strokeWidth={2} fill="none" />
        </G>
      )}
    </Sheet>
  );
});

export const Bandana = memo(function Bandana({ color }: { color: BandanaColor }) {
  return (
    <Sheet>
      <Path d="M70 160 C90 184 150 184 170 160 L172 174 C158 186 142 191 134 192 L120 214 L106 192 C98 191 82 186 68 174 Z" fill={color.fill} stroke={color.edge} strokeWidth={3} />
      <Circle cx={120} cy={197} r={4} fill="#FFFCF5" />
      <Circle cx={103} cy={184} r={3} fill="#FFFCF5" />
      <Circle cx={137} cy={184} r={3} fill="#FFFCF5" />
    </Sheet>
  );
});

export const LeftEar = memo(function LeftEar({ coat }: Furry) {
  return (
    <Sheet>
      <Path d="M50 92 C32 56 34 14 48 6 C64 0 96 30 108 58 Z" fill={coat.fur} stroke={LINE} strokeWidth={3} />
      <Path d="M58 78 C46 52 47 28 53 23 C64 24 82 42 90 58 Z" fill={EAR} />
    </Sheet>
  );
});

export const RightEar = memo(function RightEar({ coat }: Furry) {
  return (
    <Sheet>
      <Path d="M190 92 C208 56 206 14 192 6 C176 0 144 30 132 58 Z" fill={coat.fur} stroke={LINE} strokeWidth={3} />
      <Path d="M182 78 C194 52 193 28 187 23 C176 24 158 42 150 58 Z" fill={EAR} />
    </Sheet>
  );
});

export const Head = memo(function Head({ coat, mouth }: Furry & { mouth: Pose['mouth'] }) {
  return (
    <Sheet>
      <Path d="M120 40 C164 40 200 68 207 108 C210 120 219 128 217 134 C214 138 208 137 206 138 C208 145 210 149 206 152 C201 154 197 152 194 153 C178 170 150 177 120 177 C90 177 62 170 46 153 C43 152 39 154 34 152 C30 149 32 145 34 138 C32 137 26 138 23 134 C21 128 30 120 33 108 C40 68 76 40 120 40 Z" fill={coat.fur} stroke={LINE} strokeWidth={3} />
      <Path d="M207 108 C210 120 219 128 217 134 C214 138 208 137 206 138 C208 145 210 149 206 152 C201 154 197 152 194 153 C186 161 176 167 164 171 C186 156 196 130 192 92 Z" fill={coat.shade} opacity={0.4} />
      <Path d="M120 42 C111 42 109 68 105 88 C100 106 62 108 58 138 C57 160 88 175 120 175 C152 175 183 160 182 138 C178 108 140 106 135 88 C131 68 129 42 120 42 Z" fill={coat.cream} />
      <Ellipse cx={82} cy={85} rx={9} ry={5.5} fill={coat.brow} transform="rotate(-14 82 85)" />
      <Ellipse cx={158} cy={85} rx={9} ry={5.5} fill={coat.brow} transform="rotate(14 158 85)" />
      <Ellipse cx={64} cy={137} rx={13} ry={8.5} fill={BLUSH} opacity={0.85} />
      <Ellipse cx={176} cy={137} rx={13} ry={8.5} fill={BLUSH} opacity={0.85} />
      {mouth === 'open' ? (
        <G>
          <Path d="M103 145 Q120 151 137 145 C137 162 128 169 120 169 C112 169 103 162 103 145 Z" fill="#7A3F35" stroke={LINE} strokeWidth={3} />
          <Path d="M111 160 Q120 153 129 160 C127 166 123 167.5 120 167.5 C117 167.5 113 166 111 160 Z" fill="#F29C93" />
        </G>
      ) : (
        <Path d="M120 137 v7 M102 145 Q111 156 120 145 Q129 156 138 145" fill="none" stroke="#7A5140" strokeWidth={3.5} />
      )}
      <Path d="M120 121 C130 121 134 125 133 130 C131 137 125 140 120 140 C115 140 109 137 107 130 C106 125 110 121 120 121 Z" fill="#6B4636" />
      <Ellipse cx={116} cy={126} rx={4} ry={2.3} fill={WHITE} opacity={0.55} />
    </Sheet>
  );
});

export const Eyes = memo(function Eyes({ look }: { look: Pose['eyes'] }) {
  return (
    <Sheet>
      {look === 'open' &&
        [82, 158].map((x) => (
          <G key={x}>
            <Ellipse cx={x} cy={113} rx={10.5} ry={12.5} fill={EYE} />
            <Circle cx={x + 4} cy={108} r={4} fill={WHITE} />
            <Circle cx={x - 3} cy={118} r={2} fill={WHITE} opacity={0.8} />
          </G>
        ))}
      {look === 'happy' && (
        <Path d="M70 117 Q82 101 94 117 M146 117 Q158 101 170 117" fill="none" stroke={EYE} strokeWidth={5} />
      )}
      {look === 'closed' && (
        <Path
          d="M71 112 Q82 122 93 112 M75 118 l-3 4 M89 118 l3 4 M147 112 Q158 122 169 112 M151 118 l-3 4 M165 118 l3 4"
          fill="none"
          stroke={EYE}
          strokeWidth={4.5}
        />
      )}
      {look === 'reading' &&
        [84, 156].map((x) => (
          <G key={x}>
            <Ellipse cx={x} cy={118} rx={9.5} ry={10.5} fill={EYE} />
            <Circle cx={x + 3} cy={114} r={3.4} fill={WHITE} />
          </G>
        ))}
    </Sheet>
  );
});

/** The lids above reading eyes, and glasses unless Coco already wears some. They stay put while the eyes move. */
export const ReadingFace = memo(function ReadingFace({ glasses }: { glasses: boolean }) {
  return (
    <Sheet>
      <Path d="M72 109 Q83 103 95 110 M145 110 Q157 103 168 109" fill="none" stroke={EYE} strokeWidth={4} />
      {glasses && (
        <G fill="none" stroke="#6F8FA3" strokeWidth={4}>
          <Circle cx={82} cy={115} r={21} />
          <Circle cx={158} cy={115} r={21} />
          <Path d="M103 112 Q120 104 137 112" />
        </G>
      )}
    </Sheet>
  );
});

export const RaisedPaws = memo(function RaisedPaws({ coat }: Furry) {
  return (
    <Sheet>
      <G stroke={LINE} strokeWidth={3}>
        <Path d="M86 206 C54 204 22 184 6 150 C-4 128 22 114 34 134 C44 154 62 168 88 176 Z" fill={coat.fur} />
        <Path d="M14 163 C10 158 8 154 6 150 C-4 128 22 114 34 134 C37 140 40 144 44 149 C36 160 26 165 14 163 Z" fill={coat.cream} />
        <Path d="M154 206 C186 204 218 184 234 150 C244 128 218 114 206 134 C196 154 178 168 152 176 Z" fill={coat.fur} />
        <Path d="M226 163 C230 158 232 154 234 150 C244 128 218 114 206 134 C203 140 200 144 196 149 C204 160 214 165 226 163 Z" fill={coat.cream} />
      </G>
    </Sheet>
  );
});

export const Book = memo(function Book({ coat }: Furry) {
  return (
    <Sheet>
      <Path d="M52 196 C80 186 106 190 120 202 C134 190 160 186 188 196 L188 250 C160 241 134 244 120 256 C106 244 80 241 52 250 Z" fill="#B58CC9" stroke="#7D6690" strokeWidth={3} />
      <Path d="M58 192 C84 182 108 187 120 199 L120 250 C106 238 82 236 58 244 Z" fill="#FFFCF5" stroke="#7D6690" strokeWidth={2.5} />
      <Path d="M182 192 C156 182 132 187 120 199 L120 250 C134 238 158 236 182 244 Z" fill="#FFFCF5" stroke="#7D6690" strokeWidth={2.5} />
      <Path d="M70 203 C84 199 98 201 109 207 M70 214 C84 210 98 212 109 218 M70 225 C80 222 88 223 95 225 M170 203 C156 199 142 201 131 207 M170 214 C156 210 142 212 131 218" fill="none" stroke="#D6C7E8" strokeWidth={4} />
      <Ellipse cx={56} cy={226} rx={13} ry={11} fill={coat.cream} stroke={LINE} strokeWidth={3} />
      <Ellipse cx={184} cy={226} rx={13} ry={11} fill={coat.cream} stroke={LINE} strokeWidth={3} />
    </Sheet>
  );
});

const styles = StyleSheet.create({
  tall: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: `-${(HAT_ROOM / CANVAS.height) * 100}%`,
  },
});
