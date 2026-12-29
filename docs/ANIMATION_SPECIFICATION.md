# Animation specification

Coco is drawn on a 240 × 270 canvas. Each moving part is a separate
transparent layer that moves around its own pivot point.

| Part | Pivot | Idle movement |
| --- | --- | --- |
| Tail | 172, 226 | Rotates between −5° and 9° every 1.6 s |
| Body | 120, 256 | Stretches 1.8% taller over 1.8 s, then back |
| Head | 120, 160 | Still. Tilts 8° when petted |
| Eyes | 120, 113, inside the head | Blink about every 5 s |

- Movement stops when iPadOS Reduce Motion or "Less movement" is on.
- `CocoAnimationTest` is a Phase 0 technical test. Phase 1 replaces it with
  `PuppyAvatar`, described in section 5 of the
  [master brief](../puppy-study-claude-master-brief.md).
