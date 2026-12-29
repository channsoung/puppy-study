# Puppy Study --- Design System & Prototype UI Specification

> **Purpose:** This document defines the visual design system and
> screen guidance for Puppy Study. Use it alongside
> `../puppy-study-claude-master-brief.md`.
>
> **Status:** The prototype is finished and approved:
> `Puppy Study - Prototype press Play.html`, summarized in
> `Puppy Study design overview.md`. Do not build another prototype. Use
> this document to recreate that design in the real app, following the
> phases in the master brief.
>
> **If the files disagree:** the prototype wins on appearance and screen
> flow, and the master brief wins on rules, data, and build order.
>
> **Goal:** An iPad-first app that feels like a cozy illustrated storybook,
> a friendly virtual pet, and a simple study companion.

------------------------------------------------------------------------

## 1. Design Direction

### 1.1 Product feeling

Puppy Study should feel:

-   Cozy, warm, safe, and welcoming.
-   Playful without looking noisy or overly childish.
-   Calm and focused during study sessions.
-   Like a beautifully illustrated children's storybook brought to life.
-   Friendly and rewarding without pressure or guilt.
-   Premium and thoughtfully designed rather than a generic educational
    dashboard.

The product's main emotional anchor is Coco, the Corgi puppy. The room
should feel like Coco's little world, and the UI should support that
world rather than compete with it.

### 1.2 Visual references in words

Use the following qualities as direction, not as assets to copy:

-   Soft 2D children's book illustration.
-   Scandinavian children's room interiors.
-   Rounded, tactile objects.
-   Muted pastel colors.
-   Warm cream paper backgrounds.
-   Friendly, expressive character illustration.
-   Minimal, modern app UI layered over illustrated environments.

### 1.3 Avoid

-   Generic SaaS dashboard styling.
-   Harsh black borders and high-contrast neon colors.
-   Excessive gradients, glow, glassmorphism, and deep drop shadows.
-   Overly glossy 3D characters.
-   Overly detailed or cluttered backgrounds.
-   Too many cards inside cards.
-   Tiny labels, dense statistics, and complex charts on child-facing
    screens.
-   Excessive confetti, bouncing, pulsing, or continuous animation.
-   Visual similarity to Study Bunny's specific character, branding, or
    distinctive screens.

------------------------------------------------------------------------

## 2. Brand and Character

### 2.1 Brand name

**Puppy Study**

Default puppy name: **Coco**.

The child may rename Coco during onboarding or later in settings.

### 2.2 Coco character direction

Coco is an original 2D illustrated Corgi.

Character traits:

-   Friendly and curious.
-   Gentle and encouraging.
-   Playful, with a little mischief.
-   Loves books and learning.
-   Never angry, distressed, sick, or disappointed in the child.

Appearance:

-   Rounded oversized head.
-   Short body and short legs.
-   Two large upright ears.
-   Orange outer fur.
-   Soft pink inner ears.
-   Cream muzzle, chest, belly, and selected markings.
-   Dark brown eyes with small highlights.
-   Small rounded brown nose.
-   Friendly curved mouth.
-   Small fluffy tail.
-   Blue spotted bandana.

Keep the character's proportions and markings consistent across all
poses.

### 2.3 Character artwork

The prototype's Coco is the starting design. Claude Code ports it to SVG
components, refines it, and animates it with Reanimated. See sections 4 and
5 of the master brief.

-   Use one `PuppyAvatar` component on every screen.
-   Do not use random dog images or redraw Coco for each screen.
-   Keep the same proportions and recognizable silhouette.
-   The owner approves the final look and movement in Phase 1.

### 2.4 Character presentation

Coco should be prominent on Home and visible in relevant focus/reward
moments.

Suggested character sizes:

| Context | Landscape | Portrait |
| --- | --- | --- |
| Welcome and naming | 440 pt | 400 pt |
| Home room | 300 pt | 315 pt |
| Focus setup | 290 pt | 250 pt |
| Focus session | 262 pt | 380 pt |
| Session complete | 280 pt | 280 pt |
| Progress | 310 pt | 220 pt |
| Activities | 130 pt | 130 pt |

These are design starting points, not rigid dimensions.

------------------------------------------------------------------------

## 3. Color System

Use a warm pastel palette. Cream and warm white should form most of the
interface. Orange is the primary brand accent, while other pastel colors
distinguish secondary categories and activities.

### 3.1 Core palette

  Token            Hex         Intended use
  ---------------- ----------- ----------------------------
  `cream-50`       `#FFFCF5`   Main surface
  `cream-100`      `#FFF8EC`   App background
  `orange-300`     `#F2BE91`   Soft orange surfaces
  `orange-400`     `#EBA66D`   Primary brand accent
  `orange-500`     `#D98B50`   Button edge, selected outline
  `brown-400`      `#94664B`   Character outlines, not text
  `brown-500`      `#855A41`   Supporting text
  `brown-700`      `#514137`   Main text
  `peach-200`      `#F7C6AA`   Soft accent
  `yellow-200`     `#F6D98B`   Reward/coin accent
  `sage-200`       `#B8C9A8`   Positive/progress accent
  `blue-200`       `#B9D5E8`   Calm/learning accent
  `lavender-200`   `#D6C7E8`   Secondary activity accent
  `wall-blue`      `#C9DDE4`   Room wall
  `orange-200`     `#F6CFAC`   Active navigation, selected
  `white`          `#FFFFFF`   Elevated surfaces

### 3.2 Semantic colors

Create semantic tokens rather than using raw hex values throughout
components.

  Semantic token       Suggested value   Usage
  -------------------- ----------------- ----------------------
  `background`         `cream-100`       Screen background
  `surface`            `cream-50`        Cards and panels
  `surface-elevated`   `white`           Popovers and dialogs
  `text-primary`       `brown-700`       Main copy
  `text-secondary`     `brown-500`       Supporting copy
  `primary`            `orange-400`      Main action
  `primary-edge`       `orange-500`      Button bottom edge
  `selected`           `orange-200`      Active nav, selection
  `success`            `sage-200`        Positive completion
  `reward`             `yellow-200`      Coins and rewards
  `info`               `blue-200`        Information
  `secondary-accent`   `lavender-200`    Secondary activity
  `border-subtle`      `#EADFD0`         Soft outlines
  `disabled`           `#D8D0C6`         Disabled controls

### 3.3 Color usage rules

-   Keep text dark enough for comfortable reading.
-   Do not use pastel text on pastel backgrounds when contrast is weak.
-   Use orange for the most important action, not every button.
-   Use one accent color per subject or activity where possible.
-   Use soft borders rather than dark outlines on UI cards.
-   Never communicate success, failure, or status using color alone.
-   Text needs a contrast of at least 4.5:1. Use `text-primary` on orange,
    `selected`, and pastel surfaces. Use `text-secondary` only on cream and
    white.
-   Do not darken the primary button when pressed; dark text on
    `orange-500` is only 3.6:1. Show the press with scale and a smaller
    bottom edge.
-   Pastel fills are faint against cream. Give progress bars, toggles, and
    coins an outline, label, or icon.

------------------------------------------------------------------------

## 4. Typography

### 4.1 Font direction

Preferred:

-   **Nunito Sans** for interface text.
-   **Nunito** for headings if a separate family is useful.

Use a rounded, friendly typeface with strong readability. Confirm
licensing and include font files correctly if bundled.

### 4.2 Type scale

Use a small consistent scale. Values below are suggested React Native
point sizes.

| Token | Size | Weight | Usage |
| --- | --- | --- | --- |
| `timer` | 164 | 900 | Focus countdown |
| `display` | 46 | 900 | Welcome and celebration titles |
| `h1` | 34 | 900 | Screen heading |
| `h2` | 22 | 800 | Section heading |
| `body-lg` | 18 | 700 | Main child-facing copy |
| `body` | 16 | 600 | Normal text and labels |
| `caption` | 14 | 600 | Parent Zone details only |

Match exact weights to the prototype when porting each screen. Child-facing
text is never smaller than 16.

### 4.3 Typography rules

-   Prefer short sentences.
-   Use sentence case, not all caps.
-   Avoid small text on child-facing screens.
-   Use bold weight to establish hierarchy rather than many font sizes.
-   Use tabular numerals for timers and coin counts.
-   Timer digits should be large, stable, and easy to scan.
-   Avoid long paragraphs in the child experience.

------------------------------------------------------------------------

## 5. Spacing, Shape, and Elevation

### 5.1 Spacing scale

Use a 4-point base scale.

  Token          Value
  ------------ -------
  `space-1`          4
  `space-2`          8
  `space-3`         12
  `space-4`         16
  `space-5`         20
  `space-6`         24
  `space-8`         32
  `space-10`        40
  `space-12`        48
  `space-16`        64

Use consistent screen margins and avoid cramped layouts.

### 5.2 Corner radius

  Token             Value Usage
  --------------- ------- --------------------------------
  `radius-sm`          10 Small controls
  `radius-md`          16 Inputs and compact cards
  `radius-lg`          22 Standard cards
  `radius-xl`          28 Large panels
  `radius-2xl`         36 Hero panels and large surfaces
  `radius-full`       999 Pills and circular controls

### 5.3 Borders and shadows

-   Prefer a 1 pt subtle warm border.
-   Use soft, low-opacity shadows only to establish depth.
-   Avoid deep or dramatic shadows.
-   Avoid using shadows on every element.
-   Use surface contrast and spacing as the main hierarchy tools.

### 5.4 Touch targets

-   Minimum target: approximately 44 × 44 pt.
-   Prefer 48--56 pt for primary child-facing actions.
-   Keep enough spacing between adjacent controls to prevent accidental
    taps.

------------------------------------------------------------------------

## 6. Iconography and Illustration

### 6.1 Icon style

-   Rounded line icons.
-   Consistent stroke weight.
-   Simple silhouettes.
-   Prefer familiar symbols.
-   Use icons with labels for main navigation.
-   Do not mix several unrelated icon styles.

### 6.2 Icon sizing

  Context                 Size
  ------------------- --------
  Main navigation           24
  Primary action        22--24
  Small card icon           20
  Metadata                  16
  Large empty state     48--64

### 6.3 Illustration style

-   Soft 2D illustration.
-   Rounded forms.
-   Clean outlines.
-   Gentle texture.
-   Minimal detail.
-   Transparent backgrounds for individual furniture and decoration
    assets.
-   Keep the same art style across Coco, room, furniture, reward
    illustrations, and empty states.

Do not use emoji in place of icons or artwork.

------------------------------------------------------------------------

## 7. Layout and Responsive Behavior

### 7.1 Primary device

Design for iPad landscape first.

The interface should feel intentionally designed for a tablet, not like
a stretched phone app.

### 7.2 Landscape home layout

Suggested structure:

``` text
┌──────────────────────────────────────────────────────────────────────┐
│ Brand / greeting                         Coins   Level   Settings   │
├──────────────┬───────────────────────────────────────────────────────┤
│              │                                                       │
│  Navigation  │                  Coco's Room                          │
│              │                                                       │
│  Home        │       [Coco]       [Desk / Bookshelf / Room]          │
│  Focus       │                                                       │
│  Progress    │                                                       │
│  Activities  │                                                       │
│  Collection  │                                                       │
│              │                                                       │
│              │               [Start Studying]                        │
└──────────────┴───────────────────────────────────────────────────────┘
```

Guidelines:

-   Left navigation should be compact but readable.
-   Room should occupy the majority of the screen.
-   Top status area should not dominate.
-   Main action must be easy to locate.
-   Keep Coco as the visual focal point.
-   Avoid covering the character with cards or overlays.

### 7.3 Portrait behavior

For portrait orientation:

-   Reflow navigation into a compact top or bottom navigation.
-   Stack room and action areas thoughtfully.
-   Keep Coco visible.
-   Avoid tiny controls.
-   Preserve the hierarchy: Coco/room, main action, supporting
    information.

Do not simply scale the landscape layout down.

### 7.4 Safe areas

-   Respect iPad safe areas.
-   Keep controls away from screen edges.
-   Ensure popovers and dialogs remain visible.
-   Test different iPad aspect ratios and split-view conditions if
    supported.

### 7.5 Content width

Use a centered content region where appropriate. Avoid stretching text
and compact controls across the entire tablet width.

------------------------------------------------------------------------

## 8. Core Components

Build a small, consistent component library. Use typed props and
variants. Do not create abstractions for components that only appear
once unless there is a clear reuse benefit.

### 8.1 Buttons

Variants:

-   Primary: warm orange fill, dark brown text.
-   Secondary: cream/white surface with warm border.
-   Soft: pastel tinted surface.
-   Destructive: restrained red treatment, only for parent-facing
    actions.

Sizes:

-   Large: 56--60 pt height.
-   Medium: 48--52 pt.
-   Small: 40--44 pt, only for secondary contexts.

States:

-   Default.
-   Pressed.
-   Disabled.
-   Loading, if needed.

Primary button example:

``` text
[   ✨  Start Studying   ]
```

Avoid long button labels.

### 8.2 Cards

-   Warm white or white surface.
-   Rounded corners.
-   Subtle warm border.
-   Comfortable padding.
-   Clear heading and one primary content area.
-   Avoid excessive nested cards.

### 8.3 Navigation item

-   Icon plus label.
-   Active state uses soft orange background.
-   Inactive state uses muted brown text.
-   Large enough for touch.
-   Avoid icon-only navigation on the main child experience unless space
    requires it.

### 8.4 `PuppyAvatar`

Props should support:

-   Activity/state.
-   Size.
-   Optional interaction callback.
-   Loading/fallback behavior.
-   Accessibility label.

Its API stays stable so the drawing or animation technology can change
without affecting parent screens.

### 8.5 `CoinCounter`

-   Small coin illustration or icon.
-   Clear numeric balance.
-   Warm yellow accent.
-   Avoid flashing or constantly animating the balance.

### 8.6 `LevelIndicator`

-   Simple level label.
-   Short progress bar.
-   Avoid complex RPG statistics.

### 8.7 `SubjectSelector`

-   Large rounded selectable tiles.
-   Each subject can have a distinct pastel accent.
-   Use clear labels and optional simple icons.
-   Show selected state with border/fill and a check mark, not color
    alone.

### 8.8 `FocusTimer`

-   Large tabular digits.
-   Clear mode label.
-   Main control visually dominant.
-   Pause, resume, and finish early should be clearly distinguished.
-   Show selected subject.
-   Keep the timer calm; no urgent flashing or alarming colors.

### 8.9 `RewardPopup`

-   Coco celebration pose.
-   Clear reward amount.
-   One short positive sentence.
-   One primary continue button.
-   Confetti is optional and brief.
-   Avoid random reward mechanics.

### 8.10 `ProgressCard`

-   Friendly, simple summary.
-   Large key number.
-   Small supporting label.
-   Avoid complex charts for children.

### 8.11 `FurnitureSelector`

-   Visual item thumbnails.
-   Item name.
-   Coin price or unlocked state.
-   Selected state.
-   Large tap target.

------------------------------------------------------------------------

## 9. Screen-by-Screen Specification

These describe the purpose of each screen. The prototype shows the exact
layout and copy. Build each screen in the phase given by the master brief,
with real data.

### 9.1 Onboarding --- Welcome

Purpose: Introduce the app and Coco.

Content:

-   Puppy Study logo/wordmark.
-   Warm welcome headline.
-   Coco illustration.
-   Short sentence explaining the study companion.
-   Primary action: `Let's Begin`.

Design:

-   Spacious.
-   Very little text.
-   Friendly character illustration.
-   Cream background with subtle decorative details.

### 9.2 Onboarding --- Name Coco

Purpose: Let the child name the puppy.

Content:

-   Coco illustration.
-   Prompt such as `What should we call your puppy?`
-   Text input prefilled with `Coco`.
-   Primary action: `Continue`.

Keep input large and easy to use. Do not require account details.

### 9.3 Onboarding --- First Room

Purpose: Show the room and establish the home environment.

Content:

-   Room illustration.
-   Coco in the room.
-   Short welcoming copy.
-   Primary action: `Enter My Room`.

### 9.4 Home --- Coco's Room

This is the most important screen in the app.

Required elements:

-   Coco's room background.
-   Coco character.
-   Main navigation.
-   Coin count.
-   Level/XP summary.
-   Settings entry.
-   Main `Start Studying` action.
-   Optional tap-to-pet interaction.

Optional room objects:

-   Desk.
-   Chair.
-   Bookshelf.
-   Bed.
-   Rug.
-   Plant.
-   Wall decoration.

Interactions:

-   Tap Coco: show a happy reaction or small speech bubble.
-   Tap Start Studying: navigate to focus setup.
-   Tap navigation items: switch screens.
-   Tap settings: open a simple settings panel.
-   Tap a room object: show a small contextual interaction or item
    detail.

Do not make the home screen feel like a cluttered game dashboard.

### 9.5 Focus Setup

Purpose: Prepare a study session.

Content:

-   Heading: `Ready to focus?`
-   Coco in a studying or encouraging pose.
-   Subject selection.
-   Duration selection.
-   Start button.

Suggested duration options:

-   10 min.
-   15 min.
-   25 min.
-   30 min.

Subject examples:

-   Reading.
-   Math.
-   Writing.
-   Homework.
-   Other.

Use a simple selection design. The child should understand the selected
subject and duration at a glance.

### 9.6 Focus Session

Purpose: Provide a calm, distraction-light timer.

Content:

-   Large countdown.
-   Selected subject.
-   Coco studying.
-   Pause button.
-   Finish early action with confirmation. Studied minutes still count.
-   Optional short encouragement text.

Visual behavior:

-   Reduce visual clutter.
-   Keep the timer as the main focus.
-   Use gentle progress indication.
-   Avoid urgent red countdown styling.
-   Do not show distracting rewards or shop content during focus.

When paused:

-   Clearly show `Paused`.
-   Provide a prominent resume action.
-   Keep the current timer visible.

When completed:

-   Transition to a reward/completion screen.

### 9.7 Session Complete / Reward

Purpose: Celebrate effort.

Content:

-   Coco happy or celebrating.
-   Positive title such as `Great work!`
-   Focus duration.
-   Coins earned.
-   Optional XP progress.
-   Continue button.

Tone:

-   Praise effort, not intelligence or perfection.
-   Do not imply the child has disappointed Coco if they stop.
-   Keep the celebration short and calm.

### 9.8 Progress

Purpose: Show study progress in an understandable way.

Content:

-   Today's focused minutes.
-   Number of completed sessions.
-   Weekly activity summary.
-   Daily goal progress.
-   Optional subject breakdown.

Visual style:

-   Simple bars, dots, or small illustrations.
-   Avoid dense dashboards.
-   Avoid negative comparisons or leaderboards.
-   Avoid punitive streak messaging.

Example empty state:

`Every little step counts. Start a study session when you're ready.`

### 9.9 Activities

Purpose: Provide a home for tasks and later learning activities.

Initial content:

-   Simple task list.
-   Add task action.
-   Mark task complete.
-   Optional subject label.

Do not build complex task management.

### 9.10 Collection

Purpose: Show furniture and accessories the child can unlock.

Content:

-   Category tabs or simple filters.
-   Furniture thumbnails.
-   Item names.
-   Coin prices.
-   Owned/locked state.
-   Preview/select interaction.

Use the nine catalog items listed in the master brief.

### 9.11 Room Customization

Purpose: Demonstrate furniture placement.

Interactions:

-   Select an item from a tray.
-   Place or drag it within the room.
-   Turn an item around.
-   Put an item away.
-   Save, cancel, or reset changes.

Do not implement a complex physics or collision engine.

### 9.12 Parent Zone

Purpose: Keep parent-only controls separate from child-facing areas.

Content:

-   PIN screen, with setup on first use and recovery.
-   Daily study limit.
-   Daily reward limit.
-   Sound toggle.
-   Notification toggle.
-   Daily goal.
-   Coins per 10 minutes.
-   Basic weekly summary.
-   Backup and restore.

Make the parent area visually calmer and more information-oriented while
retaining the same brand colors and typography.

The prototype's fixed PIN, 1234, must not be carried into the app. See
section 11 of the master brief.

------------------------------------------------------------------------

## 10. Interaction and Motion Guidelines

### 10.1 General motion

Motion should feel soft, natural, and purposeful.

Suggested timing:

  Interaction                           Duration
  ----------------------- ----------------------
  Button press                       100--160 ms
  Small state change                 160--220 ms
  Card/panel transition              220--300 ms
  Modal appearance                   220--320 ms
  Character reaction        Depends on animation

Use ease-out for entering and ease-in-out for state transitions.

### 10.2 Button feedback

-   Slight scale down on press.
-   Return smoothly on release.
-   Avoid exaggerated bounce.
-   Do not animate every decorative element.

### 10.3 Coco feedback

-   Tap: blink, head tilt, tail wag, or short happy reaction.
-   Study start: transition to studying.
-   Session complete: celebration.
-   App idle: gentle idle loop.
-   Sleeping: only when appropriate, never as a punishment.

### 10.4 Screen transitions

-   Use subtle fade/slide transitions.
-   Keep navigation predictable.
-   Avoid long transition sequences.
-   Do not delay essential actions for animation.

### 10.5 Accessibility

-   Respect reduced-motion preferences.
-   Provide static alternatives to animated feedback.
-   Ensure controls have accessible labels.
-   Do not rely on sound or animation alone to communicate state.

------------------------------------------------------------------------

## 11. Sound Direction

Sound is optional and should be disabled or controllable by the parent.

Suggested sound palette:

-   Soft button tap.
-   Gentle page turn.
-   Small positive completion chime.
-   Quiet reward sparkle.
-   Optional room ambience.

Avoid:

-   Loud or startling sounds.
-   Repeated sounds on every small interaction.
-   Sound that pressures the child to return.
-   Audio that continues unexpectedly after leaving a screen.

Start with a soft chime when a session ends. Add other sounds in Phase 6.

------------------------------------------------------------------------

## 12. Data and Differences from the Prototype

The real app starts with no coins, level 1, no sessions, and an empty task
list. The desk, chair, and bookshelf are owned. The prototype's 28 coins,
level 2, and earlier study days are sample data only. Put sample data in
tests and the development gallery, never in the real database.

Do not carry these over from the prototype:

| Prototype | Real app |
| --- | --- |
| Fixed PIN printed on screen | Parent-chosen PIN with recovery |
| "Prototype only: jump to the end" | Removed, or available in development builds only |
| "Restart" clears everything from child settings | Moved into Parent Zone, with confirmation |
| Reminders switch does nothing | Works, or stays hidden until it does |
| Running timer is lost on reload | Survives closing and restarting |
| Daily totals never reset | New totals each local calendar day |
| "Keep going" always resumes the timer | Returns to running or paused, as before |

Do not build controls that look interactive but do nothing.

------------------------------------------------------------------------

## 13. Component and Token Organization

Follow the folder structure in section 13 of the master brief. Tokens go in
`src/theme/`, shared interface components in `src/components/`, and
feature components in their own module.

### Token implementation

-   Define tokens in one source of truth.
-   Avoid hardcoding repeated color, radius, and spacing values.
-   Provide typed theme access.
-   Keep component variants explicit.
-   Do not create a theme engine for a single initial theme.

------------------------------------------------------------------------

## 14. Quality Bar

The app should feel like one complete product, not a set of
unrelated demo screens.

### Must-have visual quality

-   Consistent palette and typography.
-   Consistent spacing and corner radii.
-   Consistent button and card styles.
-   Coco looks like the same character throughout.
-   Room art and UI belong to the same visual world.
-   Landscape layout uses the available tablet space well.
-   Portrait layout is deliberately composed.
-   Focus screen is calm and distraction-free.
-   Reward feedback is warm and restrained.

### Must-have interactions

-   Onboarding flow can be completed.
-   Home navigation works.
-   Coco can be tapped.
-   Study subject and duration can be selected.
-   Timer can start, pause, resume, and complete.
-   Completion reward appears.
-   Progress updates after a completed session.
-   Collection items can be browsed.
-   Room customization works and saves.
-   Parent settings can be opened and changed.

### Not required for the first release

-   Accounts or cloud sync.
-   App Store billing.
-   Large furniture catalog.
-   Analytics.

------------------------------------------------------------------------

## 15. Instructions for Claude Code --- Implementing the Design

Follow the phases in the master brief, including the approval stop after
each phase. This document does not add a separate build order.

For each screen:

1.  Open the prototype at that screen, in landscape and in portrait.
2.  Recreate it with React Native components and theme tokens. Do not embed
    the HTML in a web view.
3.  Compare the result with the prototype side by side.
4.  Connect it to real data and rules from the master brief.
5.  Check touch targets, text contrast, accessible labels, and reduced
    motion.

The prototype draws portrait layouts for Home, Focus setup, Focus session,
and Progress. For other screens, follow the same portrait pattern: bottom
navigation and stacked content.

The prototype canvas is 1194 × 834 pt. Also check a larger and a smaller
iPad size.

### Rules

1.  Do not redesign the product into a generic dashboard.
2.  Do not copy Study Bunny's branding or artwork.
3.  Do not make every screen a card grid.
4.  Do not use excessive gradients or shadows.
5.  Do not add unnecessary dependencies.
6.  Report what is complete, what is not, and any difference from the
    prototype.

------------------------------------------------------------------------

## 16. Final Design Principle

**The room is the world. Coco is the heart. Studying is the purpose.**

Every design decision should support those three ideas.

The child should open Puppy Study and immediately understand:

-   This is Coco's room.
-   Coco is happy to see me.
-   I can start studying.
-   My effort is appreciated.
-   I can stop when I am done.

Build a calm, beautiful, coherent experience before adding more
features.
