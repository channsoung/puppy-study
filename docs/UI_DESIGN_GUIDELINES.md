# UI design guidelines

- **How screens look:** the approved prototype in [`design/`](../design/)
- **Tokens and components:** the design system document in the same folder
- **In code:** `src/theme/index.ts`

Use theme tokens instead of raw values in screens. Artwork colors stay with
the artwork. Text contrast is at least 4.5:1, and touch targets are at least
44 pt.

| | iPad and Android tablet | iPhone and Android phone (shorter side under 600) |
|---|---|---|
| Text sizes | `type` | `phoneType`, chosen by `AppText` |
| Child-facing text | At least 16 pt | At least 15 pt, and 13 pt for small notes |
| Main buttons | 56 pt high | 48 pt high |
| Larger text setting | Up to 30% | Up to 15% |

On an iPhone, round controls and small buttons are drawn smaller than 44 pt,
and `hitSlop` keeps the area to tap at 44 pt. Give a phone its own style
instead of overriding an iPad value with `undefined`, which does nothing.
