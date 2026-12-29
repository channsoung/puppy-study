import { useEffect, type PropsWithChildren } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

const VIEW = { width: 240, height: 270 };
const FUR = '#EBA66D';
const FUR_SHADE = '#D98B50';
const CREAM = '#FFF8EC';
const LINE = '#94664B';
const EYE = '#40302A';

/** One see-through sheet of the drawing. Sheets stack so each can move on its own. */
function Sheet({ children }: PropsWithChildren) {
  return (
    <Svg style={StyleSheet.absoluteFill} viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}>
      <G strokeLinecap="round" strokeLinejoin="round">
        {children}
      </G>
    </Svg>
  );
}

interface Props {
  /** Height in points. */
  size: number;
  reducedMotion: boolean;
}

/**
 * Phase 0 proof that Coco's parts can move around their own pivot points.
 * Phase 1 replaces this with PuppyAvatar and the full set of poses.
 */
export function CocoAnimationTest({ size, reducedMotion }: Props) {
  const systemReducedMotion = useReducedMotion();
  const still = reducedMotion || systemReducedMotion;
  const scale = size / VIEW.height;

  const tail = useSharedValue(0);
  const breath = useSharedValue(1);
  const blink = useSharedValue(1);
  const tilt = useSharedValue(0);

  useEffect(() => {
    if (!still) {
      const ease = Easing.inOut(Easing.ease);
      tail.set(withRepeat(
        withSequence(withTiming(9, { duration: 800, easing: ease }), withTiming(-5, { duration: 800, easing: ease })),
        -1,
      ));
      breath.set(withRepeat(withTiming(1.018, { duration: 1800, easing: ease }), -1, true));
      blink.set(withRepeat(
        withDelay(4500, withSequence(withTiming(0.08, { duration: 120 }), withTiming(1, { duration: 120 }))),
        -1,
      ));
    }
    return () => {
      for (const value of [tail, breath, blink, tilt]) cancelAnimation(value);
      tail.set(0);
      breath.set(1);
      blink.set(1);
      tilt.set(0);
    };
  }, [still, tail, breath, blink, tilt]);

  const tailStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${tail.get()}deg` }] }));
  const bodyStyle = useAnimatedStyle(() => ({ transform: [{ scaleY: breath.get() }] }));
  const eyesStyle = useAnimatedStyle(() => ({ transform: [{ scaleY: blink.get() }] }));
  const headStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${tilt.get()}deg` }] }));

  /** Pivot points use the drawing's own coordinates. */
  const pivot = (x: number, y: number) => ({ transformOrigin: [x * scale, y * scale, 0] });

  const pet = () => {
    if (still) return;
    tilt.set(withSequence(
      withTiming(8, { duration: 220 }),
      withDelay(500, withTiming(0, { duration: 260 })),
    ));
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Pet Coco"
      onPress={pet}
      style={{ width: VIEW.width * scale, height: size }}
    >
      <Sheet>
        <Ellipse cx={120} cy={258} rx={92} ry={11} fill="#514137" opacity={0.13} />
      </Sheet>

      <Animated.View style={[StyleSheet.absoluteFill, pivot(172, 226), tailStyle]}>
        <Sheet>
          <Path d="M166 232 C182 236 206 226 208 204 C209 192 198 186 191 194 C184 204 178 212 164 212 Z" fill={FUR} stroke={LINE} strokeWidth={3} />
          <Path d="M208 204 C209 192 198 186 191 194 C188 199 190 203 195 202 C196 208 203 210 208 204 Z" fill={CREAM} stroke={LINE} strokeWidth={2.5} />
        </Sheet>
      </Animated.View>

      <Animated.View style={[StyleSheet.absoluteFill, pivot(120, 256), bodyStyle]}>
        <Sheet>
          <Path d="M74 158 C54 190 46 246 74 254 L166 254 C194 246 186 190 166 158 Z" fill={FUR} stroke={LINE} strokeWidth={3} />
          <Path d="M170 176 C186 206 188 246 166 253 L150 253 C172 238 174 204 162 174 Z" fill={FUR_SHADE} opacity={0.45} />
          <Path d="M88 166 C82 186 86 196 90 200 C90 210 95 214 99 215 C101 226 110 232 120 238 C130 232 139 226 141 215 C145 214 150 210 150 200 C154 196 158 186 152 166 Z" fill={CREAM} />
          <Ellipse cx={70} cy={250} rx={24} ry={12} fill={CREAM} stroke={LINE} strokeWidth={3} />
          <Ellipse cx={170} cy={250} rx={24} ry={12} fill={CREAM} stroke={LINE} strokeWidth={3} />
          <Path d="M62 247 v7 M71 248 v7 M169 248 v7 M178 247 v7" stroke={LINE} strokeWidth={2} fill="none" />
          <Path d="M94 204 C90 222 90 240 93 250 C97 258 113 258 116 250 L117 214" fill={CREAM} stroke={LINE} strokeWidth={3} />
          <Path d="M146 204 C150 222 150 240 147 250 C143 258 127 258 124 250 L123 214" fill={CREAM} stroke={LINE} strokeWidth={3} />
          <Path d="M101 249 v5 M108 249 v5 M132 249 v5 M139 249 v5" stroke={LINE} strokeWidth={2} fill="none" />
        </Sheet>
      </Animated.View>

      <Sheet>
        <Path d="M70 160 C90 184 150 184 170 160 L172 174 C158 186 142 191 134 192 L120 214 L106 192 C98 191 82 186 68 174 Z" fill="#B9D5E8" stroke="#6F8FA3" strokeWidth={3} />
        <Circle cx={120} cy={197} r={4} fill="#FFFCF5" />
        <Circle cx={103} cy={184} r={3} fill="#FFFCF5" />
        <Circle cx={137} cy={184} r={3} fill="#FFFCF5" />
      </Sheet>

      <Animated.View style={[StyleSheet.absoluteFill, pivot(120, 160), headStyle]}>
        <Sheet>
          <Path d="M50 92 C32 56 34 14 48 6 C64 0 96 30 108 58 Z" fill={FUR} stroke={LINE} strokeWidth={3} />
          <Path d="M58 78 C46 52 47 28 53 23 C64 24 82 42 90 58 Z" fill="#F6B7A6" />
          <Path d="M190 92 C208 56 206 14 192 6 C176 0 144 30 132 58 Z" fill={FUR} stroke={LINE} strokeWidth={3} />
          <Path d="M182 78 C194 52 193 28 187 23 C176 24 158 42 150 58 Z" fill="#F6B7A6" />
          <Path d="M120 40 C164 40 200 68 207 108 C210 120 219 128 217 134 C214 138 208 137 206 138 C208 145 210 149 206 152 C201 154 197 152 194 153 C178 170 150 177 120 177 C90 177 62 170 46 153 C43 152 39 154 34 152 C30 149 32 145 34 138 C32 137 26 138 23 134 C21 128 30 120 33 108 C40 68 76 40 120 40 Z" fill={FUR} stroke={LINE} strokeWidth={3} />
          <Path d="M207 108 C210 120 219 128 217 134 C214 138 208 137 206 138 C208 145 210 149 206 152 C201 154 197 152 194 153 C186 161 176 167 164 171 C186 156 196 130 192 92 Z" fill={FUR_SHADE} opacity={0.4} />
          <Path d="M120 42 C111 42 109 68 105 88 C100 106 62 108 58 138 C57 160 88 175 120 175 C152 175 183 160 182 138 C178 108 140 106 135 88 C131 68 129 42 120 42 Z" fill={CREAM} />
          <Ellipse cx={82} cy={85} rx={9} ry={5.5} fill="#F9D9B8" transform="rotate(-14 82 85)" />
          <Ellipse cx={158} cy={85} rx={9} ry={5.5} fill="#F9D9B8" transform="rotate(14 158 85)" />
          <Ellipse cx={64} cy={137} rx={13} ry={8.5} fill="#F7C6AA" opacity={0.85} />
          <Ellipse cx={176} cy={137} rx={13} ry={8.5} fill="#F7C6AA" opacity={0.85} />
          <Path d="M120 137 v7 M102 145 Q111 156 120 145 Q129 156 138 145" fill="none" stroke="#7A5140" strokeWidth={3.5} />
          <Path d="M120 121 C130 121 134 125 133 130 C131 137 125 140 120 140 C115 140 109 137 107 130 C106 125 110 121 120 121 Z" fill="#6B4636" />
          <Ellipse cx={116} cy={126} rx={4} ry={2.3} fill="#FFFFFF" opacity={0.55} />
        </Sheet>
        <Animated.View style={[StyleSheet.absoluteFill, pivot(120, 113), eyesStyle]}>
          <Sheet>
            {[82, 158].map((x) => (
              <G key={x}>
                <Ellipse cx={x} cy={113} rx={10.5} ry={12.5} fill={EYE} />
                <Circle cx={x + 4} cy={108} r={4} fill="#FFFFFF" />
                <Circle cx={x - 3} cy={118} r={2} fill="#FFFFFF" opacity={0.8} />
              </G>
            ))}
          </Sheet>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}
