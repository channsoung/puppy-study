import Svg, { Circle, G, Path } from 'react-native-svg';

/** The outdoor scene behind Coco on the first screens. */
export function Meadow() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 540 800" preserveAspectRatio="xMidYMax slice">
      <Circle cx={412} cy={196} r={70} fill="#FCE3A0" opacity={0.35} />
      <Circle cx={412} cy={196} r={44} fill="#FCE3A0" />
      <Path d="M90 250 c0 -24 34 -32 46 -12 c14 -18 46 -8 42 16 c20 0 18 26 0 26 H98 c-24 0 -24 -26 -8 -30 Z" fill="#FFFFFF" opacity={0.8} />
      <Path d="M0 560 C120 470 220 500 320 540 C400 500 480 500 560 530 V800 H0 Z" fill="#CBD9B9" />
      <Path d="M0 650 C140 590 300 610 540 640 V800 H0 Z" fill="#AEC29B" />
      <Path d="M78 566 v-60" stroke="#94664B" strokeWidth={12} />
      <Circle cx={78} cy={452} r={58} fill="#93AC80" />
      <Circle cx={50} cy={486} r={34} fill="#93AC80" />
      <Circle cx={62} cy={436} r={22} fill="#AEC29B" />
      <G fill="#FFFCF5">
        <Circle cx={452} cy={668} r={6} />
        <Circle cx={470} cy={702} r={5} />
        <Circle cx={70} cy={690} r={6} />
        <Circle cx={104} cy={660} r={4} />
      </G>
      <G fill="#F6D98B">
        <Circle cx={430} cy={696} r={5} />
        <Circle cx={46} cy={664} r={5} />
      </G>
    </Svg>
  );
}
