/**
 * Makes the quiet study sounds: node scripts/make-study-sounds.js
 * Everything is filtered noise from a fixed seed, so the files are our own and always come out the
 * same. The end of each sound blends into its start, so it can repeat without a click.
 */
/* global Buffer, __dirname */
const fs = require('node:fs');
const path = require('node:path');

const RATE = 22050;
const LENGTH = 16 * RATE;
const BLEND = 2 * RATE;
const TOTAL = LENGTH + BLEND;

function makeRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const noise = (random) => Float64Array.from({ length: TOTAL }, () => random() * 2 - 1);

/** "hertz" can change over time. */
function lowPass(input, hertz) {
  let last = 0;
  return input.map((value, i) => {
    const amount = 1 - Math.exp((-2 * Math.PI * (typeof hertz === 'function' ? hertz(i) : hertz)) / RATE);
    return (last += amount * (value - last));
  });
}
const highPass = (input, hertz) => {
  const low = lowPass(input, hertz);
  return input.map((value, i) => value - low[i]);
};
/** From 0 to 1 and back, "times" in each repeat, so the end always meets the start. */
const swell = (i, times, shift = 0) => 0.5 - 0.5 * Math.cos(2 * Math.PI * ((i / LENGTH) * times + shift));

function rain() {
  const random = makeRandom(11);
  const sound = highPass(lowPass(lowPass(noise(random), 3800), 5200), 350);
  // Single drops, close and far.
  for (let drop = 0; drop < 900; drop += 1) {
    const start = Math.floor(random() * TOTAL);
    const hertz = 900 + random() * 2200;
    const loud = 0.12 * random() ** 3;
    for (let i = 0; i < 700 && start + i < TOTAL; i += 1)
      sound[start + i] += loud * Math.exp(-i / 110) * Math.sin((2 * Math.PI * hertz * i) / RATE);
  }
  return sound;
}
function waves() {
  const random = makeRandom(23);
  const height = (i) => swell(i, 2) ** 2;
  const deep = lowPass(lowPass(noise(random), 260), 260);
  const foam = highPass(
    lowPass(noise(random), (i) => 500 + 2200 * height(i)),
    250,
  );
  return deep.map((value, i) => value * (1 + 1.2 * height(i)) + foam[i] * (0.05 + 0.6 * height(i)));
}
function wind() {
  const random = makeRandom(37);
  const gust = (i) => 0.6 * swell(i, 1) + 0.4 * swell(i, 3, 0.3);
  const low = lowPass(noise(random), (i) => 180 + 420 * gust(i));
  const sound = highPass(
    lowPass(low, (i) => 260 + 500 * gust(i)),
    90,
  );
  return sound.map((value, i) => value * (0.35 + 0.65 * gust(i)));
}

function save(name, sound) {
  const loop = sound.slice(0, LENGTH);
  for (let i = 0; i < BLEND; i += 1) {
    const at = (i / BLEND) * (Math.PI / 2);
    loop[i] = loop[i] * Math.sin(at) + sound[LENGTH + i] * Math.cos(at);
  }
  // The same average loudness for each, with room above for the peaks.
  const average = Math.sqrt(loop.reduce((sum, value) => sum + value * value, 0) / LENGTH);
  const data = Buffer.alloc(44 + LENGTH * 2);
  data.write('RIFF', 0);
  data.writeUInt32LE(36 + LENGTH * 2, 4);
  data.write('WAVEfmt ', 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(1, 22);
  data.writeUInt32LE(RATE, 24);
  data.writeUInt32LE(RATE * 2, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write('data', 36);
  data.writeUInt32LE(LENGTH * 2, 40);
  loop.forEach((value, i) => {
    const sample = Math.max(-1, Math.min(1, (value / average) * 0.12));
    data.writeInt16LE(Math.round(sample * 32767), 44 + i * 2);
  });
  fs.writeFileSync(path.join(__dirname, '..', 'assets', 'sounds', `${name}.wav`), data);
}

save('rain', rain());
save('waves', waves());
save('wind', wind());
