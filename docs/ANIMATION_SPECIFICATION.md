# Animation specification

Coco is drawn on a 240 × 270 canvas in `src/modules/companion/coco/art.tsx`.
Each moving part is a separate transparent layer with its own pivot point.

| Part | Pivot | Movement |
| --- | --- | --- |
| Whole body | None | Small hops when happy or celebrating |
| Tail | 172, 226 | Wags between −5° and 9° |
| Body | 120, 256 | Stretches 1.8% taller with each breath |
| Head | 120, 160 | Tilts and lowers by pose, and nods with the breath |
| Ears | 80, 74 and 160, 74 | Turn by pose, with a small twitch |
| Eyes | 120, 115 | Blink about every 5 s, and follow lines when reading |

## Poses

Poses are data in `src/modules/companion/poses.ts`. Each is the resting pose
with a few changes, so Coco always looks like the same puppy.

| Activity | Look |
| --- | --- |
| `idle` | Sitting, slow tail wag |
| `curious` | Head tilted, ears raised |
| `studying` | Glasses and book, eyes following the lines |
| `happy` | Closed smiling eyes, open mouth, quick wag, small hops |
| `sleeping` | Closed eyes, lowered head, slow breathing, still tail |
| `celebrating` | Both paws up, higher hops. Used from Phase 3 |

## Rules

- Screens use `PuppyAvatar` and choose an activity. They never move parts.
- Petting shows `happy` for 1.8 seconds, then returns to the current activity.
  Petting again restarts the time.
- Coco holds still when iPadOS Reduce Motion or "Less movement" is on, or when
  the screen is not in view.

To add a pose, add one entry to `poses.ts`. It appears in the gallery
automatically. In a development build, open Settings > See every pose.
