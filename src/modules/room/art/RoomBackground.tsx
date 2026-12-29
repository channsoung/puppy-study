import { memo } from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import type { Floor, Wall } from '@/modules/look/options';

import { ROOM } from '../geometry';
import { floorId, FloorPattern, wallId, WallPattern } from './surfaces';

/** Coco's room without furniture. Ported from the approved prototype. */
export const RoomBackground = memo(function RoomBackground({
  scale,
  wall,
  floor,
}: {
  scale: number;
  wall: Wall;
  floor: Floor;
}) {
  return (
    <Svg width={ROOM.width * scale} height={ROOM.height * scale} viewBox={`0 ${ROOM.top} ${ROOM.width} ${ROOM.height}`}>
      <G strokeLinecap="round" strokeLinejoin="round">
        <Defs>
          <WallPattern wall={wall} />
          <FloorPattern floor={floor} />
          <LinearGradient id="rb-sky" x1={0} y1={0} x2={0} y2={1}>
            <Stop offset={0} stopColor="#A9D2E8" />
            <Stop offset={1} stopColor="#FDEBCB" />
          </LinearGradient>
          <LinearGradient id={`${floorId(floor)}-base`} x1={0} y1={0} x2={0} y2={1}>
            <Stop offset={0} stopColor={floor.color} />
            <Stop offset={1} stopColor={floor.near} />
          </LinearGradient>
          <ClipPath id="rb-pane">
            <Path d="M512 306 V148 C512 86 568 48 640 48 C712 48 768 86 768 148 V306 Z" />
          </ClipPath>
        </Defs>
        <Rect x={0} y={-200} width={1194} height={600} fill={wall.color} />
        <Rect x={0} y={-200} width={1194} height={600} fill={`url(#${wallId(wall)})`} />
        <Rect x={0} y={392} width={1194} height={150} fill="#FBEFDC" />
        <G stroke="#EADBC2" strokeWidth={3}>
          <Path d="M60 410 V526 M140 410 V526 M220 410 V526 M300 410 V526 M380 410 V526 M460 410 V526 M540 410 V526 M620 410 V526 M700 410 V526 M780 410 V526 M860 410 V526 M940 410 V526 M1020 410 V526 M1100 410 V526 M1180 410 V526" />
        </G>
        <Rect x={0} y={384} width={1194} height={16} fill="#FFF8EC" />
        <Rect x={0} y={400} width={1194} height={4} fill="#E3D0B3" />
        <Rect x={0} y={524} width={1194} height={20} fill="#FFF8EC" />
        <Rect x={0} y={541} width={1194} height={4} fill="#D6BC96" />
        <Rect x={0} y={544} width={1194} height={656} fill={`url(#${floorId(floor)}-base)`} />
        {floor.pattern !== 'planks' && (
          <Rect x={0} y={544} width={1194} height={656} fill={`url(#${floorId(floor)})`} />
        )}
        {floor.pattern === 'planks' && (
          <G stroke={floor.line} strokeWidth={2.5} opacity={0.75}>
            <Path d="M0 584 H1194 M0 634 H1194 M0 694 H1194 M0 764 H1194 M0 844 H1194 M0 934 H1194 M0 1034 H1194 M0 1140 H1194" />
            <Path d="M180 544 V584 M520 544 V584 M910 544 V584 M340 584 V634 M760 584 V634 M1090 584 V634 M120 634 V694 M560 634 V694 M960 634 V694 M300 694 V764 M820 694 V764 M80 764 V844 M500 764 V844 M1040 764 V844 M280 844 V934 M740 844 V934 M460 934 V1034 M900 934 V1034" />
          </G>
        )}
        <G clipPath="url(#rb-pane)">
          <Rect x={500} y={40} width={280} height={280} fill="url(#rb-sky)" />
          <Circle cx={706} cy={122} r={27} fill="#FCE3A0" />
          <Circle cx={706} cy={122} r={42} fill="#FCE3A0" opacity={0.3} />
          <Path
            d="M534 122 c0 -14 20 -18 26 -7 c8 -10 26 -4 24 9 c10 1 10 14 0 14 H540 c-13 0 -14 -15 -6 -16 Z"
            fill="#FFFFFF"
            opacity={0.9}
          />
          <Path d="M500 246 C560 200 610 214 660 238 C710 206 750 210 790 236 V320 H500 Z" fill="#CBD9B9" />
          <Path d="M500 280 C570 246 640 262 700 274 C740 264 770 262 790 268 V320 H500 Z" fill="#AEC29B" />
          <Path d="M584 266 v-22" stroke="#94664B" strokeWidth={6} />
          <Circle cx={584} cy={226} r={23} fill="#93AC80" />
          <Circle cx={572} cy={238} r={14} fill="#93AC80" />
          <Circle cx={577} cy={219} r={9} fill="#AEC29B" />
          <Path d="M700 272 v-24 l20 -17 l20 17 v24 Z" fill="#FFF3DF" />
          <Path d="M694 250 l26 -23 l26 23" fill="none" stroke="#D98B50" strokeWidth={7} />
          <Rect x={714} y={255} width={12} height={17} fill="#94664B" />
        </G>
        <Path
          d="M512 306 V148 C512 86 568 48 640 48 C712 48 768 86 768 148 V306 Z"
          fill="none"
          stroke="#FFFCF5"
          strokeWidth={16}
        />
        <Path
          d="M502 306 V148 C502 78 564 38 640 38 C716 38 778 78 778 148 V306"
          fill="none"
          stroke="#DCC7A6"
          strokeWidth={3}
        />
        <Path d="M640 48 V306 M512 178 H768" stroke="#FFFCF5" strokeWidth={9} />
        <Rect x={488} y={304} width={304} height={20} rx={8} fill="#FFFCF5" stroke="#DCC7A6" strokeWidth={3} />
        <Path d="M452 28 H828" stroke="#94664B" strokeWidth={8} />
        <Circle cx={448} cy={28} r={9} fill="#94664B" />
        <Circle cx={832} cy={28} r={9} fill="#94664B" />
        <Path
          d="M462 32 H562 C560 110 534 176 498 216 C502 262 508 312 512 344 H456 C462 240 466 130 462 32 Z"
          fill="#F7C6AA"
          stroke="#DDA182"
          strokeWidth={3}
        />
        <Path
          d="M488 36 C488 112 482 170 476 212 M520 36 C518 100 504 160 488 206 M482 226 C482 266 480 306 478 340"
          fill="none"
          stroke="#E9AF91"
          strokeWidth={3}
        />
        <Path
          d="M818 32 H718 C720 110 746 176 782 216 C778 262 772 312 768 344 H824 C818 240 814 130 818 32 Z"
          fill="#F7C6AA"
          stroke="#DDA182"
          strokeWidth={3}
        />
        <Path
          d="M792 36 C792 112 798 170 804 212 M760 36 C762 100 776 160 792 206 M798 226 C798 266 800 306 802 340"
          fill="none"
          stroke="#E9AF91"
          strokeWidth={3}
        />
        <Path d="M462 212 Q482 226 502 214" fill="none" stroke="#D98B50" strokeWidth={8} />
        <Path d="M818 212 Q798 226 778 214" fill="none" stroke="#D98B50" strokeWidth={8} />
        <Path d="M170 70 Q300 132 440 78" fill="none" stroke="#94664B" strokeWidth={3} />
        <G stroke="#FFFCF5" strokeWidth={2}>
          <Path d="M194 81 L230 93 L204 121 Z" fill="#F6D98B" />
          <Path d="M242 96 L279 102 L257 134 Z" fill="#D6C7E8" />
          <Path d="M292 103 L329 103 L311 137 Z" fill="#F7C6AA" />
          <Path d="M342 102 L378 96 L365 130 Z" fill="#B8C9A8" />
          <Path d="M390 93 L424 83 L416 118 Z" fill="#F6D98B" />
        </G>
        <Path d="M526 560 L754 560 L880 800 L440 800 Z" fill="#FFF3CF" opacity={0.4} />
        <Ellipse cx={640} cy={704} rx={178} ry={42} fill="#514137" opacity={0.12} />
        <Ellipse cx={640} cy={694} rx={172} ry={42} fill="#A994C4" />
        <Ellipse cx={640} cy={684} rx={172} ry={41} fill="#D6C7E8" />
        <Ellipse
          cx={640}
          cy={684}
          rx={146}
          ry={31}
          fill="none"
          stroke="#F1EAF8"
          strokeWidth={4}
          strokeDasharray="10 11"
        />
      </G>
    </Svg>
  );
});
