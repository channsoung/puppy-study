# UI design guidelines

- **How screens look:** the approved prototype in [`design/`](../design/)
- **Tokens and components:** the design system document in the same folder
- **In code:** `src/theme/index.ts`

Use theme tokens instead of raw values in screens. Artwork colors stay with
the artwork. Child-facing text is at least 16 pt, text contrast is at least
4.5:1, and touch targets are at least 44 pt. iPadOS larger text can enlarge text by up to 30%.
