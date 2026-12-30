import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { type } from '@/theme';

/** Large time display, for time left or for time so far. Each digit has a fixed width, so the numbers never shift as they change. */
export function Countdown({
  seconds,
  fontSize,
  countsUp = false,
}: {
  seconds: number;
  fontSize: number;
  countsUp?: boolean;
}) {
  const two = (value: number) => String(value).padStart(2, '0');
  const text = `${two(Math.floor(seconds / 60))}:${two(seconds % 60)}`;
  const minutes = countsUp ? Math.floor(seconds / 60) : Math.ceil(seconds / 60);

  return (
    <View
      accessible
      accessibilityRole="timer"
      accessibilityLabel={`${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ${countsUp ? 'so far' : 'left'}`}
      style={styles.row}
    >
      {[...text].map((character, index) => (
        <AppText
          key={index}
          allowFontScaling={false}
          style={[
            type.timer,
            { fontSize, lineHeight: fontSize * 1.12, width: fontSize * (character === ':' ? 0.3 : 0.62) },
            styles.character,
          ]}
        >
          {character}
        </AppText>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  character: { textAlign: 'center' },
});
