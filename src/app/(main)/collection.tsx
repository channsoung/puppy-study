import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { ScreenScroll } from '@/components/ScreenScroll';
import { useLayout } from '@/components/useLayout';
import { useProgressStore } from '@/modules/rewards/store';
import { CATALOG } from '@/modules/room/catalog';
import { fitItem, ItemArt } from '@/modules/room/components/ItemArt';
import { useRoomStore } from '@/modules/room/store';
import { colors, fonts, radius, space } from '@/theme';

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'furniture', label: 'Furniture' },
  { id: 'decoration', label: 'Decorations' },
] as const;
const PER_ROW = 3;

export default function CollectionScreen() {
  const router = useRouter();
  const { portrait } = useLayout();
  const coins = useProgressStore((state) => state.coins);
  const { owned, placements, buy } = useRoomStore();

  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('all');
  // Starts on the first thing there is still to get.
  const [chosenId, setChosenId] = useState(() => (CATALOG.find(({ id }) => !owned.includes(id)) ?? CATALOG[0])?.id);
  const [buying, setBuying] = useState(false);
  const [failed, setFailed] = useState(false);

  const chosen = CATALOG.find(({ id }) => id === chosenId);
  if (!chosen) return null;

  const isOwned = owned.includes(chosen.id);
  const inRoom = placements.some(({ itemId }) => itemId === chosen.id);
  const price = chosen.price ?? 0;
  const missing = isOwned ? 0 : Math.max(0, price - coins);

  const note = failed
    ? "That didn't work. Your coins are safe. Please try again."
    : isOwned
      ? inRoom
        ? "It's in your room."
        : "It's yours. Where should it go?"
      : missing > 0
        ? `Save ${missing} more to bring it home.`
        : 'You have enough coins for this.';

  const act = async () => {
    if (isOwned) {
      router.replace({ pathname: '/room/arrange', params: { item: chosen.id } });
      return;
    }
    setBuying(true);
    setFailed((await buy(chosen.id)) === 'failed');
    setBuying(false);
  };

  const shown = CATALOG.filter(({ type }) => tab === 'all' || type === tab);
  const rows = Array.from({ length: Math.ceil(shown.length / PER_ROW) }, (_, row) =>
    shown.slice(row * PER_ROW, (row + 1) * PER_ROW),
  );

  return (
    <ScreenScroll title="Collection">
      <View style={[styles.columns, { flexDirection: portrait ? 'column' : 'row' }]}>
        <View style={[styles.panel, !portrait && styles.panelLandscape]}>
          <View style={[styles.stage, portrait ? styles.stagePortrait : styles.stageLandscape]}>
            <View style={styles.floor} />
            <ItemArt itemId={chosen.id} {...fitItem(chosen.id, 270, portrait ? 150 : 330)} />
          </View>
          <View style={styles.details}>
            <AppText variant="h2" style={styles.name}>
              {chosen.name}
            </AppText>
            <AppText accessibilityLiveRegion="polite">{note}</AppText>
            <Button
              label={isOwned ? (inRoom ? 'Move it' : 'Put in room') : `Get for ${price} coins`}
              disabled={missing > 0 || buying}
              onPress={() => void act()}
            />
          </View>
        </View>

        <View style={styles.shop}>
          <View accessibilityRole="radiogroup" accessibilityLabel="Show" style={styles.tabs}>
            {TABS.map(({ id, label }) => (
              <Pressable
                key={id}
                accessibilityRole="radio"
                accessibilityLabel={label}
                accessibilityState={{ checked: tab === id }}
                onPress={() => setTab(id)}
                style={[styles.tab, tab === id && styles.tabOn]}
              >
                <AppText style={styles.strong}>{label}</AppText>
              </Pressable>
            ))}
          </View>
          {rows.map((row) => (
            <View key={row[0]?.id} style={styles.row}>
              {row.map((item) => {
                const status = owned.includes(item.id) ? 'Yours' : `${item.price} coins`;
                return (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${item.name}, ${status}`}
                    accessibilityState={{ selected: item.id === chosen.id }}
                    onPress={() => {
                      setChosenId(item.id);
                      setFailed(false);
                    }}
                    style={[styles.tile, item.id === chosen.id && styles.tileOn]}
                  >
                    <View style={styles.thumb}>
                      <ItemArt itemId={item.id} {...fitItem(item.id, 130, 100)} />
                    </View>
                    <AppText style={[styles.strong, styles.center]}>{item.name}</AppText>
                    <AppText tone="secondary">{status}</AppText>
                  </Pressable>
                );
              })}
              {/* Keeps the last row's tiles the same width. */}
              {Array.from({ length: PER_ROW - row.length }, (_, index) => (
                <View key={index} style={styles.gap} />
              ))}
            </View>
          ))}
        </View>
      </View>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  columns: { flexGrow: 1, gap: space[6] },
  strong: { fontFamily: fonts.bodyStrong },
  center: { textAlign: 'center' },
  panel: { overflow: 'hidden', borderRadius: radius.xxl, backgroundColor: colors.wall },
  panelLandscape: { width: 330 },
  stage: { alignItems: 'center', justifyContent: 'flex-end', paddingBottom: space[6] },
  stageLandscape: { flex: 1, minHeight: 370 },
  stagePortrait: { height: 200 },
  floor: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 84,
    borderTopWidth: 8,
    borderColor: colors.background,
    backgroundColor: '#E6BF92',
  },
  details: { padding: space[6], gap: space[3], backgroundColor: colors.surface },
  name: { fontSize: 25, lineHeight: 31 },
  shop: { flex: 1, gap: space[3] },
  tabs: { flexDirection: 'row', gap: space[2] },
  tab: {
    height: 48,
    paddingHorizontal: space[5],
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
  },
  tabOn: { borderColor: colors.primaryEdge, backgroundColor: colors.selected },
  row: { flexDirection: 'row', gap: space[3] },
  tile: {
    flex: 1,
    height: 190,
    paddingVertical: space[3],
    alignItems: 'center',
    borderRadius: radius.xl,
    borderWidth: 3,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
  },
  tileOn: { borderColor: colors.primaryEdge },
  thumb: { flex: 1, justifyContent: 'center' },
  gap: { flex: 1 },
});
