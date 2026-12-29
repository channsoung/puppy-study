import { memo } from 'react';
import { View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg';

import { OUTFITS } from '@/modules/companion/coco/outfits';
import { BANDANAS, COATS, FLOORS, pick, WALLS } from '@/modules/look/options';
import { floorId, FloorPattern, wallId, WallPattern } from '@/modules/room/art/surfaces';
import { fitItem, ItemArt } from '@/modules/room/components/ItemArt';

import type { ShopItem } from '../shop';

/** A small picture of anything in Collection. */
export const ShopArt = memo(function ShopArt({
  item,
  width,
  height,
}: {
  item: ShopItem;
  width: number;
  height: number;
}) {
  if (item.kind === 'item') return <ItemArt itemId={item.id} {...fitItem(item.id, width, height)} />;
  return (
    <View pointerEvents="none" style={{ width, height }}>
      <Drawing item={item} />
    </View>
  );
});

function Drawing({ item }: { item: ShopItem }) {
  switch (item.kind) {
    case 'item':
      return null;
    case 'wear': {
      const outfit = OUTFITS[item.id];
      return (
        outfit && (
          <Svg width="100%" height="100%" viewBox={outfit.box}>
            <G strokeLinecap="round" strokeLinejoin="round">
              <outfit.Art />
            </G>
          </Svg>
        )
      );
    }
    case 'coat': {
      const { fur, shade, cream } = pick(COATS, item.id.replace('coat-', ''));
      return (
        <Svg width="100%" height="100%" viewBox="0 0 100 100">
          <G stroke="#94664B" strokeWidth={3} strokeLinejoin="round">
            <Path
              d="M16 44 C8 24 12 8 20 8 C30 8 40 20 44 28 Z M84 44 C92 24 88 8 80 8 C70 8 60 20 56 28 Z"
              fill={shade}
            />
            <Circle cx={50} cy={56} r={38} fill={fur} />
            <Path
              d="M50 20 C45 34 46 50 26 62 C28 80 40 91 50 91 C60 91 72 80 74 62 C54 50 55 34 50 20 Z"
              fill={cream}
              stroke="none"
            />
          </G>
          <Circle cx={33} cy={52} r={4.5} fill="#40302A" />
          <Circle cx={67} cy={52} r={4.5} fill="#40302A" />
          <Path
            d="M44 63 h12 l-6 6 Z M43 75 Q50 81 57 75"
            fill="#6B4636"
            stroke="#6B4636"
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </Svg>
      );
    }
    case 'bandana': {
      const { fill, edge } = pick(BANDANAS, item.id.replace('bandana-', ''));
      return (
        <Svg width="100%" height="100%" viewBox="0 0 100 96">
          <G stroke={edge} strokeWidth={3} strokeLinejoin="round">
            <Path d="M12 22 C12 4 88 4 88 22 C88 40 12 40 12 22 Z M22 21 C22 32 78 32 78 21 C78 11 22 11 22 21 Z" fill={fill} fillRule="evenodd" />
            <Path d="M14 28 C30 42 70 42 86 28 C82 52 66 76 50 90 C34 76 18 52 14 28 Z" fill={fill} />
          </G>
          <G fill="#FFFCF5">
            <Circle cx={50} cy={74} r={4} />
            <Circle cx={38} cy={58} r={3.5} />
            <Circle cx={62} cy={58} r={3.5} />
            <Circle cx={28} cy={44} r={3} />
            <Circle cx={50} cy={48} r={3} />
            <Circle cx={72} cy={44} r={3} />
          </G>
        </Svg>
      );
    }
    case 'wall': {
      const wall = pick(WALLS, item.id);
      return (
        <Svg width="100%" height="100%" viewBox="0 0 260 200">
          <Defs>
            <WallPattern wall={wall} />
          </Defs>
          <Rect x={3} y={3} width={254} height={194} rx={24} fill={wall.color} />
          <Rect
            x={3}
            y={3}
            width={254}
            height={194}
            rx={24}
            fill={`url(#${wallId(wall)})`}
            stroke="#DCC7A6"
            strokeWidth={6}
          />
        </Svg>
      );
    }
    case 'floor': {
      const floor = pick(FLOORS, item.id);
      const clip = `tile-${floor.id}`;
      return (
        <Svg width="100%" height="100%" viewBox="0 0 260 200">
          <Defs>
            <FloorPattern floor={floor} />
            <ClipPath id={clip}>
              <Rect x={3} y={3} width={254} height={194} rx={24} />
            </ClipPath>
          </Defs>
          <G clipPath={`url(#${clip})`}>
            <Rect x={0} y={0} width={260} height={200} fill={floor.near} />
            {floor.pattern === 'planks' ? (
              <Path
                d="M0 50 H260 M0 100 H260 M0 150 H260 M90 0 V50 M190 50 V100 M60 100 V150 M160 150 V200"
                stroke={floor.line}
                strokeWidth={4}
              />
            ) : (
              <Rect x={0} y={0} width={260} height={200} fill={`url(#${floorId(floor)})`} />
            )}
          </G>
          <Rect x={3} y={3} width={254} height={194} rx={24} fill="none" stroke="#DCC7A6" strokeWidth={6} />
        </Svg>
      );
    }
  }
}
