import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

const Front = () => (
  <G>
    <Path d="M16 76 C22 128 218 128 224 76 V110 C224 146 16 146 16 110 Z" fill="#CBE0EE" />
    <G fill="#FFFCF5" stroke="none">
      <Ellipse cx={120} cy={126} rx={9} ry={7} />
      <Circle cx={108} cy={117} r={4} />
      <Circle cx={116} cy={112} r={4} />
      <Circle cx={125} cy={112} r={4} />
      <Circle cx={133} cy={117} r={4} />
    </G>
  </G>
);

/** The near side of the bed, drawn again over Coco during a nap. */
export function PuppyBedFront() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 240 150">
      <G stroke="#6F8FA3" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Front />
      </G>
    </Svg>
  );
}

export function PuppyBed() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 240 150">
      <G stroke="#6F8FA3" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <Ellipse cx={120} cy={140} rx={112} ry={8} fill="#514137" opacity={0.14} stroke="none" />
        <Path d="M16 74 C12 26 60 14 120 14 C180 14 228 26 224 74 V110 C224 146 16 146 16 110 Z" fill="#B9D5E8" />
        <Ellipse cx={120} cy={78} rx={82} ry={36} fill="#93B6CC" />
        <Ellipse cx={120} cy={86} rx={78} ry={28} fill="#FFF8EC" />
        <Front />
      </G>
    </Svg>
  );
}
