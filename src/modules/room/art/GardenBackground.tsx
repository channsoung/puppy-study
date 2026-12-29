import { memo } from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { ROOM } from '../geometry';

const PICKETS = Array.from({ length: 27 }, (_, index) => index * 46 - 6);
/** Flowers in front of the fence: where, how tall, and which color. */
const FLOWERS: readonly [number, number, string][] = [
  [30, 40, '#F6C3CF'],
  [74, 28, '#F6D98B'],
  [118, 44, '#D6C7E8'],
  [168, 30, '#F2BE91'],
  [216, 42, '#F6C3CF'],
  [262, 26, '#FFFCF5'],
  [310, 40, '#F6D98B'],
  [352, 30, '#D6C7E8'],
  [398, 44, '#F29C93'],
  [444, 28, '#FFFCF5'],
  [836, 42, '#F6D98B'],
  [880, 28, '#F6C3CF'],
  [926, 44, '#D6C7E8'],
  [972, 30, '#FFFCF5'],
  [1016, 42, '#F29C93'],
  [1062, 28, '#F6D98B'],
  [1108, 44, '#F6C3CF'],
  [1154, 32, '#D6C7E8'],
];
const TUFTS: readonly [number, number][] = [
  [196, 610],
  [330, 560],
  [420, 742],
  [250, 800],
  [850, 590],
  [1010, 640],
  [1120, 760],
  [930, 786],
  [470, 880],
  [780, 900],
  [160, 930],
  [1040, 930],
  [600, 990],
  [320, 1060],
  [880, 1080],
];

function Cloud({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <Path
      transform={`translate(${x} ${y}) scale(${size})`}
      d="M0 0 c0 -26 38 -34 48 -12 c14 -20 48 -8 44 16 c20 2 20 28 0 28 H12 c-24 0 -26 -28 -12 -32 Z"
      fill="#FFFFFF"
      opacity={0.9}
    />
  );
}

/** Coco's garden without furniture. It uses the same drawing size and floor line as the bedroom. */
export const GardenBackground = memo(function GardenBackground({ scale }: { scale: number }) {
  return (
    <Svg width={ROOM.width * scale} height={ROOM.height * scale} viewBox={`0 ${ROOM.top} ${ROOM.width} ${ROOM.height}`}>
      <Defs>
        <LinearGradient id="gb-sky" x1={0} y1={0} x2={0} y2={1}>
          <Stop offset={0} stopColor="#9CCBE4" />
          <Stop offset={1} stopColor="#FDEFD3" />
        </LinearGradient>
        <LinearGradient id="gb-grass" x1={0} y1={0} x2={0} y2={1}>
          <Stop offset={0} stopColor="#C5D8AC" />
          <Stop offset={1} stopColor="#9FBC87" />
        </LinearGradient>
        <ClipPath id="gb-blanket">
          <Path d="M498 640 H782 L836 730 H444 Z" />
        </ClipPath>
      </Defs>
      <G strokeLinecap="round" strokeLinejoin="round">
        <Rect x={0} y={-200} width={1194} height={720} fill="url(#gb-sky)" />
        <Circle cx={820} cy={110} r={82} fill="#FCE3A0" opacity={0.35} />
        <Circle cx={820} cy={110} r={52} fill="#FCE3A0" />
        <Cloud x={250} y={90} size={1.3} />
        <Cloud x={560} y={30} size={0.9} />
        <Cloud x={960} y={-60} size={1.2} />
        <Cloud x={420} y={-110} size={1.1} />

        <Path d="M0 330 C180 230 360 250 540 320 C720 230 960 220 1194 310 V520 H0 Z" fill="#D5E1C3" />
        <Path d="M0 390 C240 310 460 330 660 380 C860 320 1040 330 1194 380 V520 H0 Z" fill="#BFD2A9" />

        {/* Coco's house, seen from the garden. */}
        <G stroke="#94664B" strokeWidth={3}>
          <Path d="M560 270 V232 H584 V256" fill="#D98B7C" />
          <Path d="M500 296 H700 V400 H500 Z" fill="#FFF3DF" />
          <Path d="M482 302 L536 240 H664 L718 302 Z" fill="#E9A46A" />
          <Path d="M582 400 V346 C582 328 618 328 618 346 V400 Z" fill="#A87450" />
          <Circle cx={611} cy={372} r={2.5} fill="#F6D98B" stroke="none" />
          <Path d="M522 326 H558 V360 H522 Z M642 326 H678 V360 H642 Z" fill="#CFE8F2" />
          <Path d="M540 326 V360 M522 343 H558 M660 326 V360 M642 343 H678" />
        </G>

        {/* Trees at both sides. */}
        <G stroke="#6F875F" strokeWidth={3}>
          <Path d="M262 420 C270 360 268 320 262 270 H300 C296 320 294 360 302 420 Z" fill="#B88460" stroke="#94664B" />
          <Path
            d="M282 80 C330 70 360 104 354 140 C392 156 392 214 350 226 C340 262 292 272 270 250 C230 264 188 236 196 200 C160 176 176 124 216 124 C222 92 252 74 282 80 Z"
            fill="#9DB989"
          />
          <Path
            d="M1050 430 C1062 340 1058 290 1050 220 H1100 C1094 290 1092 340 1104 430 Z"
            fill="#B88460"
            stroke="#94664B"
          />
          <Path
            d="M1070 -20 C1130 -36 1172 4 1166 52 C1214 74 1214 150 1160 166 C1146 214 1086 226 1058 198 C1006 216 954 178 966 132 C920 100 940 36 992 34 C1000 -6 1036 -28 1070 -20 Z"
            fill="#A9C295"
          />
        </G>
        <G fill="#E58F80" stroke="#B5655A" strokeWidth={2.5}>
          <Circle cx={1010} cy={92} r={11} />
          <Circle cx={1086} cy={50} r={11} />
          <Circle cx={1136} cy={118} r={11} />
          <Circle cx={1064} cy={148} r={11} />
        </G>
        <Path
          d="M232 150 q14 -14 30 -6 M288 200 q16 -12 32 0 M1020 20 q18 -14 36 -4"
          fill="none"
          stroke="#C6D8B6"
          strokeWidth={6}
        />

        <Rect x={0} y={484} width={1194} height={716} fill="url(#gb-grass)" />
        <G fill="#FFFCF5" stroke="#D9C8AC" strokeWidth={3}>
          <Path d="M-10 424 H1204 V440 H-10 Z M-10 466 H1204 V482 H-10 Z" />
          {PICKETS.map((x) => (
            <Path key={x} d={`M${x} 504 V410 L${x + 13} 394 L${x + 26} 410 V504 Z`} />
          ))}
        </G>
        <Path d="M0 506 Q150 488 300 504 T600 502 T900 504 T1194 498 V540 H0 Z" fill="#B3CB9B" />

        <G strokeWidth={4}>
          {FLOWERS.map(([x, tall, color]) => (
            <G key={x}>
              <Path
                d={`M${x} 526 V${526 - tall} M${x} 520 q-10 -2 -13 -11 M${x} 520 q10 -2 13 -11`}
                stroke="#7E9A6B"
                fill="none"
              />
              <G fill={color}>
                {[0, 72, 144, 216, 288].map((turn) => (
                  <Circle
                    key={turn}
                    cx={x + 8 * Math.sin((turn * Math.PI) / 180)}
                    cy={526 - tall - 8 * Math.cos((turn * Math.PI) / 180)}
                    r={6.5}
                  />
                ))}
              </G>
              <Circle cx={x} cy={526 - tall} r={5} fill="#C99A3F" />
            </G>
          ))}
        </G>

        {/* Stepping stones from the house to the blanket. */}
        <G fill="#E9E0CF" stroke="#C9BBA0" strokeWidth={3}>
          <Ellipse cx={612} cy={534} rx={34} ry={9} />
          <Ellipse cx={646} cy={566} rx={40} ry={11} />
          <Ellipse cx={612} cy={604} rx={46} ry={13} />
        </G>
        <G stroke="#86A46F" strokeWidth={4} fill="none">
          {TUFTS.map(([x, y]) => (
            <Path key={`${x}-${y}`} d={`M${x} ${y} q-4 -12 -12 -16 M${x} ${y} V${y - 22} M${x} ${y} q4 -12 12 -16`} />
          ))}
        </G>

        <Path d="M498 648 H782 L836 738 H444 Z" fill="#514137" opacity={0.14} />
        <G clipPath="url(#gb-blanket)">
          <Rect x={440} y={636} width={400} height={100} fill="#FFF8EC" />
          <Path
            d="M526 640 H554 L522 730 H482 Z M583 640 H611 L599 730 H560 Z M640 640 H669 L677 730 H638 Z M697 640 H726 L755 730 H716 Z M754 640 H782 L836 730 H794 Z"
            fill="#F2A99C"
            opacity={0.75}
          />
          <Path
            d="M440 652 H840 V666 H440 Z M440 682 H840 V700 H440 Z M440 718 H840 V732 H440 Z"
            fill="#F2A99C"
            opacity={0.55}
          />
        </G>
        <Path d="M498 640 H782 L836 730 H444 Z" fill="none" stroke="#C97F72" strokeWidth={3} />
      </G>
    </Svg>
  );
});
