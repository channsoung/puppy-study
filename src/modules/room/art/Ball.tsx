import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

export function Ball() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100">
      <G stroke="#94664B" strokeWidth={3} strokeLinecap="round">
        <Circle cx={50} cy={50} r={42} fill="#F7C6AA" />
        <Path d="M12 32 C36 44 64 44 88 32 M12 68 C36 56 64 56 88 68" fill="none" stroke="#FFFCF5" strokeWidth={8} />
        <Circle cx={50} cy={50} r={42} fill="none" />
        <Path d="M28 24 q8 -9 18 -9" fill="none" stroke="#fff" strokeWidth={5} />
      </G>
    </Svg>
  );
}

/** Drawn separately, because it does not turn when the ball rolls. */
export function BallShadow() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100">
      <Ellipse cx={50} cy={93} rx={36} ry={6} fill="#514137" opacity={0.15} />
    </Svg>
  );
}
