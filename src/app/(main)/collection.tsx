import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { ScreenScroll } from '@/components/ScreenScroll';
import { useLayout } from '@/components/useLayout';
import { useLookStore } from '@/modules/look/store';
import { useProgressStore } from '@/modules/rewards/store';
import { findItem } from '@/modules/room/catalog';
import { RoomScene } from '@/modules/room/components/RoomScene';
import { placeInRoom } from '@/modules/room/layout';
import { fitsIn, getRoom, ROOMS } from '@/modules/room/rooms';
import { useRoomStore } from '@/modules/room/store';
import { ShopArt } from '@/modules/shop/components/ShopArt';
import { isInUse, isOwned, SHOP_TABS, tryOn, type ShopItem } from '@/modules/shop/shop';
import { colors, fonts, radius, space } from '@/theme';

const [FIRST_TAB] = SHOP_TABS;

/** Everything there is to get and wear. The picture shows the chosen thing in the child's own room. */
export default function CollectionScreen() {
  const router = useRouter();
  const { height } = useWindowDimensions();
  const { portrait, compact, content } = useLayout();
  const coins = useProgressStore((state) => state.coins);
  const { owned, layouts, room: current, enter, buy } = useRoomStore();
  const { look, change } = useLookStore();

  const has = (item: ShopItem) => isOwned(item, owned);
  /** Starts on the first thing there is still to get. */
  const firstIn = (items: readonly ShopItem[]) => items.find((item) => !has(item)) ?? items[0];

  const [tabId, setTabId] = useState(FIRST_TAB?.id);
  const tab = SHOP_TABS.find(({ id }) => id === tabId) ?? FIRST_TAB;
  const [chosenId, setChosenId] = useState(() => firstIn(FIRST_TAB?.items ?? [])?.id);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const chosen = tab?.items.find(({ id }) => id === chosenId);
  if (!tab || !chosen) return null;

  const roomItem = chosen.kind === 'item' ? findItem(chosen.id) : undefined;
  const forCoco = chosen.kind === 'wear' || chosen.kind === 'coat' || chosen.kind === 'bandana';
  // Walls, floors, and pictures only make sense in the bedroom.
  const room = forCoco || (roomItem && fitsIn(current, roomItem)) ? current : 'bedroom';
  const placements = layouts[room];
  const elsewhere = ROOMS.find(({ id }) => id !== room && layouts[id].some(({ itemId }) => itemId === chosen.id));

  const mine = has(chosen);
  const inRoom = placements.some(({ itemId }) => itemId === chosen.id);
  const inUse = mine && isInUse(look, chosen);
  const price = chosen.price ?? 0;
  const missing = mine ? 0 : Math.max(0, price - coins);

  const getNote = () => {
    if (failed) return "That didn't work. Your coins are safe. Please try again.";
    if (!mine && chosen.earn) return `${chosen.earn} to earn this.`;
    if (missing > 0) return `Save ${missing} more to bring it home.`;
    if (!mine) return 'You have enough coins for this.';
    if (chosen.kind === 'item') {
      if (inRoom) return `It's in your ${getRoom(room).word}.`;
      return elsewhere ? `It's in your ${elsewhere.word} now.` : "It's yours. Where should it go?";
    }
    if (chosen.kind === 'wall' || chosen.kind === 'floor')
      return inUse ? "It's in your room." : 'Shall we use this one?';
    return inUse ? 'It looks lovely!' : 'Shall we try it?';
  };

  const getLabel = () => {
    if (!mine && chosen.earn) return 'Go and study';
    if (!mine) return `Get for ${price} coins`;
    if (chosen.kind === 'item')
      return inRoom ? 'Move it' : elsewhere ? 'Bring it here' : `Put in ${getRoom(room).word}`;
    if (chosen.kind === 'wear') return inUse ? 'Take it off' : 'Wear it';
    return inUse ? 'Using it' : 'Use it';
  };

  const act = async () => {
    if (!mine && chosen.earn) {
      router.navigate('/focus');
      return;
    }
    if (mine && chosen.kind === 'item') {
      enter(room);
      router.replace({ pathname: '/room/arrange', params: { item: chosen.id } });
      return;
    }
    setBusy(true);
    if (!mine) setFailed((await buy(chosen.id)) === 'failed');
    else if (chosen.kind === 'wear' && inUse) setFailed(!(await change({ [chosen.slot]: null })));
    else setFailed(!(await change(tryOn(look, chosen))));
    setBusy(false);
  };

  const choose = (item: ShopItem | undefined) => {
    setChosenId(item?.id);
    setFailed(false);
  };

  const size = compact
    ? { width: 132, height: 150 }
    : portrait
      ? { width: 330, height: 270 }
      : { width: 330, height: Math.min(440, Math.max(180, height - content.top - content.bottom - 280)) };

  const perRow = 3;
  const rows = Array.from({ length: Math.ceil(tab.items.length / perRow) }, (_, row) =>
    tab.items.slice(row * perRow, (row + 1) * perRow),
  );

  const picture = (
    <View style={[styles.panel, portrait && styles.panelPortrait, compact && styles.panelCompact]}>
      <RoomScene
        room={room}
        activity={forCoco ? 'happy' : 'idle'}
        placements={roomItem && !inRoom ? [...placements, placeInRoom(roomItem, placements)] : placements}
        look={tryOn(look, chosen)}
        preview={{ ...size, show: forCoco ? 'close' : 'room' }}
      />
      <View style={[styles.details, portrait && styles.detailsPortrait, compact && styles.detailsCompact]}>
        <AppText variant="h2" style={!compact && styles.name}>
          {chosen.name}
        </AppText>
        <AppText accessibilityLiveRegion="polite">{getNote()}</AppText>
        <Button
          label={getLabel()}
          disabled={missing > 0 || busy || (inUse && chosen.kind !== 'wear')}
          onPress={() => void act()}
        />
      </View>
    </View>
  );

  const small = compact ? 'caption' : 'body';
  const tabs = (
    <View accessibilityRole="radiogroup" accessibilityLabel="Show" style={[styles.tabs, compact && styles.tabsCompact]}>
      {SHOP_TABS.map(({ id, label, items }) => (
        <Pressable
          key={id}
          accessibilityRole="radio"
          accessibilityLabel={label}
          accessibilityState={{ checked: tab.id === id }}
          onPress={() => {
            setTabId(id);
            choose(firstIn(items));
          }}
          style={[styles.tab, compact && styles.tabCompact, tab.id === id && styles.tabOn]}
        >
          <AppText style={styles.strong}>{label}</AppText>
        </Pressable>
      ))}
    </View>
  );

  return (
    <ScreenScroll title="Collection" aside={picture}>
      {compact ? (
        // One line that slides, so the things themselves stay in view.
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.slider}
          contentContainerStyle={styles.sliderContent}
        >
          {tabs}
        </ScrollView>
      ) : (
        tabs
      )}
      <View style={styles.rows}>
        {rows.map((row) => (
          <View key={row[0]?.id} style={[styles.row, compact && styles.tight]}>
            {row.map((item) => {
              const status = isInUse(look, item)
                ? 'Using it'
                : has(item)
                  ? 'Yours'
                  : item.earn
                    ? 'Not yet earned'
                    : `${item.price} coins`;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.name}, ${status}`}
                  accessibilityState={{ selected: item.id === chosen.id }}
                  onPress={() => choose(item)}
                  style={[styles.tile, compact && styles.tileCompact, item.id === chosen.id && styles.tileOn]}
                >
                  <View style={[styles.thumb, compact && styles.thumbCompact]}>
                    <ShopArt item={item} width={compact ? 84 : 120} height={compact ? 66 : 92} />
                  </View>
                  <AppText variant={small} style={[styles.strong, styles.center]}>
                    {item.name}
                  </AppText>
                  <AppText variant={small} tone="secondary">
                    {status}
                  </AppText>
                </Pressable>
              );
            })}
            {/* Keeps the last row's tiles the same width. */}
            {Array.from({ length: perRow - row.length }, (_, index) => (
              <View key={index} style={styles.gap} />
            ))}
          </View>
        ))}
      </View>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  strong: { fontFamily: fonts.bodyStrong },
  center: { textAlign: 'center' },
  panel: { overflow: 'hidden', borderRadius: radius.xxl, backgroundColor: colors.surface },
  panelPortrait: { flexDirection: 'row' },
  panelCompact: { borderRadius: radius.xl },
  details: { padding: space[6], gap: space[3] },
  detailsPortrait: { flex: 1, justifyContent: 'center' },
  detailsCompact: { padding: space[3], gap: space[2] },
  name: { fontSize: 25, lineHeight: 31 },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  tabsCompact: { flexWrap: 'nowrap' },
  /** Reaches both edges, so it is clear that there is more. */
  slider: { flexGrow: 0, marginHorizontal: -space[4] },
  sliderContent: { paddingHorizontal: space[4] },
  tab: {
    height: 48,
    paddingHorizontal: space[5],
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
  },
  tabCompact: { height: 40, paddingHorizontal: space[4] },
  tabOn: { borderColor: colors.primaryEdge, backgroundColor: colors.selected },
  rows: { gap: space[3] },
  row: { flexDirection: 'row', gap: space[3] },
  tile: {
    flex: 1,
    minHeight: 190,
    paddingVertical: space[3],
    paddingHorizontal: space[2],
    alignItems: 'center',
    borderRadius: radius.xl,
    borderWidth: 3,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
  },
  tileOn: { borderColor: colors.outline },
  thumb: { flex: 1, minHeight: 100, justifyContent: 'center' },
  tileCompact: {
    minHeight: 136,
    paddingVertical: space[2],
    paddingHorizontal: space[1],
    borderRadius: radius.lg,
    borderWidth: 2,
  },
  thumbCompact: { minHeight: 70 },
  tight: { gap: space[2] },
  gap: { flex: 1 },
});
