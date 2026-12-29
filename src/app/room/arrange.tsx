import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { useBack } from '@/components/useBack';
import { useLayout } from '@/components/useLayout';
import { findItem } from '@/modules/room/catalog';
import { fitItem, ItemArt } from '@/modules/room/components/ItemArt';
import { RoomScene } from '@/modules/room/components/RoomScene';
import { placeInRoom, type Placement } from '@/modules/room/layout';
import { fitsIn, getRoom, ROOMS } from '@/modules/room/rooms';
import { useRoomStore } from '@/modules/room/store';
import { colors, fonts, radius, space } from '@/theme';

function withItem(placements: Placement[], itemId: string): Placement[] {
  const item = findItem(itemId);
  if (!item || placements.some((placement) => placement.itemId === itemId)) return placements;
  return [...placements, placeInRoom(item, placements)];
}

/** Changes stay on this screen until they are saved. */
export default function ArrangeRoomScreen() {
  const router = useRouter();
  const { item: startWith } = useLocalSearchParams<{ item?: string }>();
  const { portrait, compact, safe, content, nav, statusHeight } = useLayout();
  const trayHeight = compact ? 104 : 140;
  const { owned, layouts, room, save } = useRoomStore();
  const saved = layouts[room];
  const { word } = getRoom(room);
  const usable = owned.flatMap((id) => findItem(id) ?? []).filter((item) => fitsIn(room, item));
  const first = usable.find(({ id }) => id === startWith)?.id ?? null;
  /** Where something is now, if it is not in this room. */
  const getPlace = (itemId: string) => {
    const other = ROOMS.find(({ id }) => id !== room && layouts[id].some((item) => item.itemId === itemId));
    return other ? `In ${other.name.toLowerCase()}` : 'Tap to add';
  };

  const [draft, setDraft] = useState(() => (first ? withItem(saved, first) : saved));
  const [selectedId, setSelectedId] = useState<string | null>(first);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const selected = draft.some(({ itemId }) => itemId === selectedId) && selectedId ? findItem(selectedId) : undefined;
  const change = (itemId: string, update: Partial<Placement>) =>
    setDraft((items) => items.map((item) => (item.itemId === itemId ? { ...item, ...update } : item)));

  const addOrChoose = (itemId: string) => {
    setDraft((items) => withItem(items, itemId));
    setSelectedId(itemId);
  };
  const reset = () => {
    setDraft(saved);
    setSelectedId(null);
  };
  const leave = () => router.replace('/home');
  useBack(leave);
  const saveRoom = async () => {
    setSaving(true);
    setFailed(false);
    if (await save(room, draft)) {
      router.replace({ pathname: '/home', params: { from: 'arranged' } });
    } else {
      setFailed(true);
      setSaving(false);
    }
  };

  const line = failed
    ? "That didn't save. Try again."
    : selected
      ? `${selected.name}: drag to move`
      : 'Tap something to move it';

  return (
    <View style={styles.root}>
      <RoomScene
        room={room}
        activity="curious"
        placements={draft}
        arrange={{ selectedId, onSelect: setSelectedId, onMove: (itemId, x, y) => change(itemId, { x, y }) }}
      />

      <View
        style={[
          styles.tray,
          portrait
            ? { left: nav.margin, right: nav.margin, bottom: Math.max(safe.bottom, nav.margin), height: trayHeight }
            : {
                left: safe.left + nav.margin,
                top: Math.max(safe.top, nav.margin),
                bottom: Math.max(safe.bottom, nav.margin),
                width: nav.width,
              },
        ]}
      >
        <ScrollView
          horizontal={portrait}
          accessibilityLabel="Your things"
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.trayContent}
        >
          {usable.map((item) => {
            const itemId = item.id;
            const inRoom = draft.some((placement) => placement.itemId === itemId);
            const where = inRoom ? 'In here' : getPlace(itemId);
            const chosen = selected?.id === itemId;
            return (
              <Pressable
                key={itemId}
                accessibilityRole="button"
                accessibilityLabel={`${item.name}. ${where}`}
                accessibilityState={{ selected: chosen }}
                onPress={() => addOrChoose(itemId)}
                style={[
                  styles.trayItem,
                  portrait ? styles.trayItemPortrait : styles.trayItemLandscape,
                  compact && styles.trayItemCompact,
                  chosen && styles.chosen,
                ]}
              >
                <View style={[styles.thumb, compact && styles.thumbCompact]}>
                  <ItemArt itemId={itemId} {...(compact ? fitItem(itemId, 62, 38) : fitItem(itemId, 84, 52))} />
                </View>
                <AppText numberOfLines={1} style={[styles.trayName, compact && styles.trayTextCompact]}>
                  {item.name}
                </AppText>
                <AppText style={[styles.trayWhere, compact && styles.trayTextCompact]}>{where}</AppText>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View
        pointerEvents="box-none"
        style={[
          styles.top,
          compact && styles.topCompact,
          { top: content.top, left: content.left, right: content.right },
        ]}
      >
        <View style={[styles.line, { height: statusHeight }]}>
          <AppText variant="bodyLg" accessibilityRole="header" accessibilityLiveRegion="polite">
            {line}
          </AppText>
        </View>
        <View style={styles.buttons}>
          <Button variant="secondary" label="Cancel" onPress={leave} />
          <Button variant="secondary" label="Reset" onPress={reset} />
          <Button label={`Save ${word}`} disabled={saving} onPress={() => void saveRoom()} />
        </View>
      </View>

      {selected && (
        <View
          pointerEvents="box-none"
          style={[
            styles.buttons,
            styles.itemButtons,
            {
              right: content.right,
              bottom: portrait ? Math.max(safe.bottom, nav.margin) + trayHeight + space[3] : content.bottom,
            },
          ]}
        >
          <Button
            variant="secondary"
            label="Turn around"
            onPress={() =>
              change(selected.id, { flipped: !draft.find(({ itemId }) => itemId === selected.id)?.flipped })
            }
          />
          <Button
            variant="secondary"
            label="Put away"
            onPress={() => {
              setDraft((items) => items.filter(({ itemId }) => itemId !== selected.id));
              setSelectedId(null);
            }}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  tray: {
    position: 'absolute',
    borderRadius: 32,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  trayContent: { padding: space[2], gap: space[2] },
  trayItem: {
    borderRadius: radius.lg,
    borderWidth: 3,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trayItemPortrait: { width: 118, height: 121 },
  trayItemLandscape: { height: 118 },
  trayItemCompact: { width: 92, height: 84, borderRadius: radius.md, borderWidth: 2 },
  thumbCompact: { height: 42 },
  trayTextCompact: { fontSize: 13, lineHeight: 16 },
  chosen: { borderColor: colors.primaryEdge, backgroundColor: '#FBE3CE' },
  thumb: { height: 56, justifyContent: 'center' },
  trayName: { fontFamily: fonts.bodyStrong, fontSize: 16, lineHeight: 20 },
  trayWhere: { fontSize: 16, lineHeight: 20 },
  top: {
    position: 'absolute',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
  },
  topCompact: { gap: space[2] },
  line: {
    paddingHorizontal: space[5],
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
  },
  buttons: { flexDirection: 'row', gap: space[2] },
  itemButtons: { position: 'absolute' },
});
