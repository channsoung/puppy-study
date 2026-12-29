# Puppy Study --- Complete Product & Engineering Brief

> **Purpose:** This document is the source of truth for product rules,
> engineering, and build order.
>
> **Related files:**
>
> -   `design/Puppy Study - Prototype press Play.html`: the approved interactive
>     prototype. Source of truth for how screens look and flow.
> -   `design/Puppy Study design overview.md`: summary of the prototype's
>     screens, rules, and visual system.
> -   `design/puppy-study-design-system-prototype.md`: design tokens and
>     component guidance.
>
> If the files disagree, this brief wins on rules, data, and build order;
> the prototype wins on appearance and screen flow. Raise any other
> conflict with the user.
>
> **Product status:** Product direction and initial architecture are
> defined. The first release should be an offline-first iPad app. Build
> incrementally and verify each phase before moving on.
>
> **Important:** Puppy Study is inspired by the *functionality* of Study
> Bunny (https://superbyte.site/tutorial), but must use original
> branding, character artwork, UI composition, copy, and assets. Do not
> copy Study Bunny's intellectual property.

------------------------------------------------------------------------

## 1. Product Vision

**Puppy Study** is a cozy, child-friendly study companion app built
around a virtual Corgi puppy. It combines a focus timer, positive study
habits, gentle gamification, a customizable room, and a friendly virtual
pet.

The first user is an 8-year-old child in the owner's family. The app is
meant for long-term use, so it should grow with the child and could
eventually serve other children and families.

Designing for long-term use means:

-   Write copy an 8-year-old can read alone, without baby talk that they
    will soon outgrow.
-   Keep subjects, goals, session lengths, and catalog items as data, not
    hardcoded screen logic, so they can change as the child gets older.
-   Protect years of study history: safe migrations, and backup/export
    before the app becomes an everyday tool.

The experience should feel like:

-   A cozy illustrated storybook.
-   A friendly virtual pet.
-   A simple study and focus tool.
-   A small, safe world that rewards effort without pressuring children.

The puppy's default name is **Coco**, but the child can rename it.

### Product principles

1.  Encourage effort and consistency, not perfection.
2.  Never shame or punish a child for missing a session or day.
3.  Coco must never become sad, sick, or distressed because the child
    did not study or interact.
4.  Make the main study flow simple enough for a young child to use
    independently.
5.  Keep parent controls separate and protected.
6.  Prefer offline-first and privacy-preserving design.
7.  Avoid manipulative engagement mechanics, streak anxiety, and endless
    play loops.
8.  Use gentle animations and sounds; support reduced motion and
    sound-off use.
9.  Keep the initial release focused. Avoid building a large game before
    the study experience works well.

### Initial non-goals

Do not include in the first release:

-   Ads.
-   Public profiles or social feeds.
-   Chat, messaging, or contact with strangers.
-   Unnecessary collection of personal information.
-   In-app purchases.
-   Competitive leaderboards.
-   Cloud accounts or mandatory registration.
-   Punitive streak systems or negative pet states.

------------------------------------------------------------------------

## 2. Platform and Technology Decisions

### Target platform

-   Primary: iPad, landscape orientation.
-   Also support: iPad portrait orientation.
-   Build responsive layouts that adapt to supported iPad sizes and safe
    areas.
-   Test on a physical iPad. No local simulator is available.

### Recommended stack

| Area | Technology | Notes |
| --- | --- | --- |
| App | React Native | Native iOS app |
| Framework | Expo | Prebuild generates the iOS project in CI |
| Language | TypeScript | Strict typing |
| Navigation | Expo Router | File-based routing |
| Character art | react-native-svg | Coco, room, and furniture as vector components |
| Animation | Reanimated | Coco's movement, transitions, feedback |
| Gestures | React Native Gesture Handler | Dragging and touch interactions |
| State | Zustand | Lightweight application state |
| Local database | Expo SQLite | Offline-first persistence |
| Secure storage | Expo SecureStore | Parent PIN hash |
| Files | Expo FileSystem | Backup/export |
| Build | GitHub Actions, macOS runner | Produces an unsigned IPA |
| Install | SideStore | Signs and installs on the owner's iPad |
| Package manager | npm | Single app, no workspace |

### Technical constraints and guidance

-   **Rive is not used.** Coco already exists as layered SVG in the
    prototype, and Claude Code can write and revise SVG and Reanimated
    code directly. A `.riv` file has to be authored in the Rive editor.
    If Rive is ever reconsidered, use `@rive-app/react-native` with data
    binding; its old state machine input methods no longer work.
-   Validate the latest stable compatible Expo, React Native,
    react-native-svg, Reanimated, and Gesture Handler versions before
    installation. Install with `npx expo install`. Do not blindly pin
    versions from this document.
-   Prefer libraries included in Expo Go. This keeps quick testing on the
    iPad possible without a new IPA for every change.
-   Do not add Skia unless a concrete rendering requirement cannot be
    met with React Native views, SVG, and Reanimated.
-   Do not introduce microservices or a complex backend for the initial
    release.
-   A backend such as Supabase may be considered later for optional
    backup or sync, but it is explicitly deferred.

### Development and installation workflow

Development happens on a Windows PC. There is no Mac, no local iOS
simulator, and no paid Apple Developer account. EAS device builds,
TestFlight, and the App Store are therefore unavailable for now.

**Daily development**

1.  Run the Expo dev server on Windows.
2.  Open the app on the iPad in Expo Go over local Wi-Fi, if the App
    Store version of Expo Go supports the project's SDK.
3.  If it does not, install a development-client IPA once through
    SideStore and connect that to the dev server. Rebuild it only when
    native dependencies or configuration change.

**Installable builds**

1.  A manually triggered GitHub Actions workflow runs on a macOS runner.
2.  It installs dependencies, runs type checks, lint, and tests, then
    runs `npx expo prebuild --platform ios`.
3.  It builds the Release configuration with `xcodebuild` for a generic
    iOS device with `CODE_SIGNING_ALLOWED=NO`.
4.  It puts the `.app` in a `Payload` folder, zips it as an `.ipa`, and
    uploads it as a workflow artifact.
5.  The owner opens the IPA in SideStore on the iPad, which signs it with
    their Apple Account.

**Limits to design around**

-   With a free Apple Account, the signature lasts 7 days and must be
    refreshed in SideStore. SideStore tries to do this in the background.
-   A free account allows 3 installed apps, including SideStore itself,
    and 10 App IDs a week. Keep one stable bundle identifier.
-   Installing an update over the app should keep its data. Deleting the
    app erases it. Verify the update case in Phase 0 with real saved data.
-   macOS runners are free for public repositories. Private repositories
    on the free plan have a limited monthly allowance, roughly 190 macOS
    minutes at current rates. Run IPA builds manually, not on every push;
    run checks on a Linux runner.
-   Avoid features that need paid entitlements, such as push
    notifications, iCloud, and associated domains. Use local
    notifications only, and confirm the notification library does not add
    a push entitlement that breaks signing.
-   Never commit Apple credentials or pairing files. The workflow needs
    neither.

### Architecture principles

-   Feature-oriented modules.
-   Clear separation of UI, business logic, persistence, animation
    control, and shared types.
-   SQLite access must be behind repositories/services. Do not put SQL
    directly in UI components.
-   Use migrations for schema changes.
-   Use database transactions for multi-step writes such as reward
    settlement.
-   Keep business logic testable and independent from screens.
-   Avoid unnecessary abstractions and premature generalization.

------------------------------------------------------------------------

## 3. Visual Identity and Art Direction

### Overall style

-   Original 2D illustrated cartoon artwork.
-   Soft pastel palette.
-   Rounded shapes and clean, friendly outlines.
-   Subtle paper or painted texture where appropriate.
-   Soft shadows and warm lighting, but avoid deep shadows and heavy
    gradients.
-   Cozy storybook atmosphere.
-   Clear silhouettes and simple details that remain readable on an
    iPad.
-   Avoid generic AI-looking artwork, over-detailed backgrounds, and
    excessive visual effects.

### Color palette

  Role                       Color          Hex
  -------------------------- -------------- -----------
  Main cream                 Cream          `#FFF8EC`
  Surface                    Warm white     `#FFFCF5`
  Character primary          Corgi orange   `#EBA66D`
  Character outline/detail   Soft brown     `#94664B`
  Accent                     Pastel peach   `#F7C6AA`
  Accent                     Soft yellow    `#F6D98B`
  Accent                     Sage green     `#B8C9A8`
  Accent                     Sky blue       `#B9D5E8`
  Accent                     Lavender       `#D6C7E8`
  Text                       Dark brown     `#514137`

Use the palette consistently. Maintain sufficient contrast for text and
controls.

### Typography

Suggested direction:

-   Nunito Sans for interface text.
-   Nunito for headings if a separate heading family is useful.
-   A rounded display font may be used sparingly for playful labels.
-   Ensure all chosen fonts have appropriate licensing and include the
    required character coverage.

### UI principles

-   Large, child-friendly touch targets.
-   Rounded cards and buttons.
-   Clear visual hierarchy.
-   Short labels and simple language.
-   Gentle feedback on taps.
-   Subtle button scaling and transitions.
-   Optional haptics and positive sound effects.
-   No unnecessary motion.
-   Respect system reduced-motion settings.
-   Support sound-off use without losing essential feedback.

------------------------------------------------------------------------

## 4. Coco --- Original Corgi Character Specification

### Character identity

Coco is a friendly, curious, playful, gentle Corgi. Coco can be slightly
mischievous but should always feel safe, kind, and encouraging. Coco
loves reading, learning, and spending time in the study room.

### Appearance

-   Short, rounded body.
-   Oversized rounded head.
-   Short legs and paws.
-   Fluffy but simple silhouette.
-   Two large upright ears.
-   Orange outer fur with soft pink inner ears.
-   Orange forehead and upper body.
-   Cream muzzle, chest, and belly.
-   White facial markings and paws.
-   Large dark-brown eyes with highlights.
-   Small rounded brown nose.
-   Curved, expressive mouth.
-   Small fluffy tail.

### Proportion guide

-   Head: approximately 45% of character height.
-   Body: approximately 35%.
-   Legs and paws: approximately 20%.

Keep proportions consistent across all poses and expressions.

### Required poses and views

Initial prototype priority:

1.  Front view.
2.  Three-quarter view.
3.  Sitting pose.
4.  Standing pose.

Later, add side view and additional activity poses if needed.

### Expression sheet

Create consistent expressions for:

-   Neutral.
-   Happy.
-   Very happy.
-   Sleepy.
-   Surprised.
-   Curious.
-   Excited.
-   Relaxed.

### Character consistency rules

Every asset must preserve:

-   Two upright ears.
-   Orange and cream fur pattern.
-   Rounded head and short legs.
-   Dark-brown eyes.
-   Same nose shape and placement.
-   Consistent body proportions.
-   Same recognizable character identity.

Do not allow each pose to look like a different dog. Create and use a
character reference sheet as the source of truth.

### Who makes Coco

**Claude Code is responsible for Coco's artwork and animation.** The
prototype's Coco is the approved starting design: an orange and cream
Corgi with a blue spotted bandana.

1.  Extract the `Coco`, `Item`, and `RoomBg` SVG sources from the
    prototype HTML. They are packed in its `__bundler/manifest` block
    (base64, gzip) and listed in `__bundler/ext_resources`.
2.  Port them to typed `react-native-svg` components.
3.  Refine Coco as needed while keeping the same recognizable character.
4.  Show the owner a pose sheet and get approval before Phase 1 is
    considered complete.

### Asset deliverables

-   One layered `Coco` component, reused on every screen.
-   Pose and expression definitions as data, not separate drawings.
-   A development-only gallery screen showing every pose, expression, and
    animation. This is the character reference sheet.
-   Static poses for reduced motion.
-   App icon based on Coco.

Suggested location:

``` text
src/modules/companion/
  components/
    PuppyAvatar.tsx      # Public component used by screens
    coco/                # Head, body, tail, eyes, mouth, props
  poses.ts
  animations.ts
```

------------------------------------------------------------------------

## 5. Coco Animation System --- SVG and Reanimated

### Structure

Draw Coco as separate layers so each part can move on its own: tail,
body, paws, head, ears, eyes, mouth, bandana, and props such as glasses
and a book. Give every moving part a documented pivot point.

### Poses and activities

The prototype already defines six poses: idle, curious, happy, study,
celebrate, and sleep. Eating and playing are later additions.

| Activity | Expected behavior | Phase |
| --- | --- | --- |
| `idle` | Gentle breathing, blinking, tail wag | 1 |
| `curious` | Head tilt, raised ears | 1 |
| `studying` | Glasses and book, blinking, small reading movements | 1 |
| `happy` | Smile, faster tail wag, gentle bounce | 1 |
| `sleeping` | Closed eyes, slow breathing | 1 |
| `celebrating` | Happy jump and tail wag, brief confetti behind Coco | 3 |
| `eating` | Looking down, chewing | Later |
| `playing` | Pawing, small jumps | Later |

### Component API

Screens describe what Coco is doing. They never control individual body
parts.

``` ts
type PuppyActivity =
  | 'idle'
  | 'curious'
  | 'studying'
  | 'happy'
  | 'sleeping'
  | 'celebrating';

interface PuppyAvatarProps {
  activity: PuppyActivity;
  size: number;
  onPet?: () => void;
  accessibilityLabel?: string;
}
```

Keep this API stable so the drawing can be improved, or the animation
technology replaced, without changing screens.

### Transition rules

1.  A pet reaction plays once, then returns to the current activity.
2.  Celebration overrides idle, then returns to idle.
3.  Studying stays active during a running focus session. Paused sessions
    show idle.
4.  A new activity cancels the previous one cleanly. Coco must never get
    stuck in a state.
5.  Sleeping is only for rest. It is never a penalty.

### Animation quality requirements

-   Idle and sleeping loops must be seamless.
-   Avoid flicker, sudden repositioning, or inconsistent proportions.
-   Run animation on the UI thread. Stop loops when Coco is off screen.
-   With reduced motion or "Less movement" on, show static poses.
-   Do not use excessive particles or continuous high-cost effects.

### Technical check in Phase 0

Before drawing everything, prove on the iPad that a layered SVG can
rotate and scale around its pivot points smoothly. If animating transforms
on SVG groups is unreliable, render each moving part as its own SVG inside
an `Animated.View` and animate that instead.

------------------------------------------------------------------------

## 6. Coco's Study Room

### Art direction

Coco's room should look like a cozy, pastel, Scandinavian-inspired
children's study room illustrated in a storybook style.

Use a side-facing or slightly dimensional perspective. Avoid a complex
isometric scene for the MVP.

### Room composition

-   **Left:** Window, outdoor scenery, plants, and simple wall decor.
-   **Center:** Coco, desk, chair, and primary interaction area.
-   **Right:** Bookshelf, storage, bed, and decorations.
-   **Bottom:** Floor, rug, and a few toys.

Coco must remain the visual focus.

### Background

The background is a vector component ported from the prototype's `RoomBg`.

Requirements:

-   Do not embed Coco in the background.
-   Do not embed furniture if it is intended to be customizable.
-   Keep wall and floor visually separable.
-   Keep the center composition safe for Coco and the main interaction.
-   Avoid placing essential decorative details where they will be
    cropped on other aspect ratios.

### Furniture

Furniture pieces are separate vector components ported from the
prototype's `Item`, so the child can customize the room.

| Item | Type | Price (coins) |
| --- | --- | --- |
| Little Desk | Furniture | Owned |
| Cozy Chair | Furniture | Owned |
| Bookshelf | Furniture | Owned |
| Bouncy Ball | Decoration | 5 |
| Little Plant | Decoration | 8 |
| Star Picture | Decoration | 10 |
| Cloud Rug | Decoration | 12 |
| Moon Lamp | Furniture | 18 |
| Puppy Bed | Furniture | 25 |

The six unowned items cost 78 coins in total. With a 30-minute day earning
about 6 coins, that is roughly two weeks of studying. This is enough to
launch, but long-term use needs a larger catalog. Adding an item should
only require its drawing and one catalog entry.

### Decoration assets

Examples:

-   Wall pictures.
-   Stars.
-   Plants.
-   Books.
-   Cushions.
-   Toys.
-   Desk lamp.
-   Flower pots.

### Room interactions

Planned interactions:

-   Tap to select an item.
-   Drag to move an item.
-   Turn an item around (mirror it left to right).
-   Put an item away.
-   Deselect an item.
-   Save its position.
-   Later: free rotation, scale items, grid snapping, collision restrictions, room
    themes, and more furniture.

### Position persistence

Use one fixed logical room canvas for every device and orientation, and
scale or crop the view of it. Store positions as normalized coordinates
from `0` to `1` **of that canvas**, not of the screen.

Give each item a zone: floor items stay on the floor, wall items stay on
the wall, and rugs lie flat behind other items. Clamp positions to the
zone and to the area visible in both orientations, so nothing floats or
disappears when the iPad is turned.

Store at least:

-   The owned item it refers to.
-   Normalized x/y position.
-   Whether it is flipped.
-   Z-index, where depth cannot be derived from the y position.

Do not persist temporary drag state on every pointer movement. Persist
at the appropriate interaction completion point.

------------------------------------------------------------------------

## 7. App Navigation and Main Screens

### Main navigation

Initial main navigation:

1.  Home.
2.  Focus.
3.  Progress.
4.  Activities.
5.  Collection.

Parent Zone must be separate and protected.

### Home screen

The home screen is the main room experience.

Suggested landscape composition:

-   Left-side navigation.
-   Large central room scene.
-   Coco visible in the room.
-   Top-right area for coins, XP/level, and settings.
-   Prominent **Start Studying** action.
-   Small contextual interactions with Coco and room objects.

For portrait orientation, reflow the layout rather than merely shrinking
the landscape design.

### Reusable UI components

Build reusable components only where they provide consistency:

-   `PuppyAvatar`
-   `CoinCounter`
-   `LevelIndicator`
-   `PrimaryButton`
-   `SubjectSelector`
-   `FocusTimer`
-   `RewardPopup`
-   `FurnitureSelector`
-   `NavigationSidebar`
-   `ProgressCard`

Keep components focused and avoid building a large generic component
framework prematurely.

### Screen responsibilities

-   **Home:** Room, Coco, summary indicators, start-study entry point.
-   **Focus:** Setup, timer, selected subject, session controls.
-   **Progress:** Study history and child-friendly progress summaries.
-   **Activities:** Tasks and later learning activities.
-   **Collection:** Furniture, accessories, and unlocked items.
-   **Room Customize:** Arrange furniture and decorations.
-   **Puppy interaction/care:** Optional positive interactions, without
    punitive needs.
-   **Parent Zone:** Parent settings, reports, daily limits, and reward
    configuration.

------------------------------------------------------------------------

## 8. Focus Timer and Study Sessions

The focus timer is a core feature and must be reliable even when the app
is backgrounded or terminated.

### Timer modes

The first release has one mode: a **countdown** of 10, 15, 25, or 30
minutes, as in the prototype.

Break timers and a stopwatch are deferred. Neither is in the approved
prototype, and an open-ended stopwatch needs its own reward and limit
rules.

### Session controls

-   Select subject and duration.
-   Start.
-   Pause and resume.
-   Finish early, with a confirmation.

The countdown pauses while the confirmation is open. "Keep going" returns
to the previous state: running if it was running, paused if it was paused.

### Session outcomes

| Status | When | Result |
| --- | --- | --- |
| `completed` | Countdown reaches zero | Counts the full target time |
| `finished_early` | Child ends after 1 minute or more | Counts whole minutes studied |
| `discarded` | Child ends before 1 minute | Not counted, no reward, kind message |

### Reliability requirement

**Do not use a JavaScript interval as the source of truth for elapsed
time.** An interval may only refresh the display.

iPadOS may suspend the app while it is in the background. Store
timestamps and calculate elapsed time from them.

Persist these fields:

-   `startedAt`
-   `targetSeconds`
-   `accumulatedSeconds`: focused time banked before the last pause
-   `lastResumedAt`: start of the current running stretch; empty when
    paused
-   Session status
-   Selected subject
-   Reward settlement status

Elapsed time is `accumulatedSeconds`, plus the time since `lastResumedAt`
when running. It is never less than zero or more than `targetSeconds`.

On app resume or restart:

1.  Read the persisted session.
2.  Determine whether it was running or paused.
3.  Calculate elapsed time using timestamps.
4.  If the target has been reached, complete the session exactly once.
5.  Otherwise, reopen the focus screen with the correct remaining time.

Schedule a local notification for the end of the countdown where
permitted. Cancel or reschedule it on pause, resume, and early finish. Do
not rely on it for timer accuracy.

### Session rules

-   Paused time must not count as focused time.
-   Only one session can be active at a time.
-   Force-closing the app does not stop a running countdown. If it ended
    while the app was closed, show the reward on the next launch.
-   A session belongs to the local calendar date on which it started, even
    if it ends after midnight.
-   Persist every state change immediately.
-   If the device clock moves backward, treat that stretch as zero time.
    Never show an error to the child.

------------------------------------------------------------------------

## 9. Rewards, Coins, XP, and Progression

Gamification should support study habits, not pressure children.

### Reward rules

Studied minutes count even when a child stops early.

-   **Coins:** `max(1, round(minutes / 10 * coinsPerTenMinutes))`, then
    capped by what remains of the daily coin limit. At the default rate, 10,
    15, 25, and 30 minutes earn 2, 3, 5, and 6 coins.
-   **XP:** 1 point per minute studied. XP has no daily cap beyond the
    study limit.
-   **Levels:** a new level every 100 points. Carry over extra points and
    handle more than one level at once.
-   **Daily goal:** shown as paw prints and celebrated, with no extra
    coins.
-   When the coin limit is reached, say "All coins earned today" and
    still praise the effort.

Each session stores the rate and the coins it earned, so later changes in
Parent Zone do not alter history.

### Parent-adjustable values

| Setting | Default | Range | Step |
| --- | --- | --- | --- |
| Daily study limit | 60 min | 15--180 min | 15 min |
| Daily goal | 30 min | 10--90 min | 5 min |
| Daily coin limit | 20 coins | 5--60 coins | 5 coins |
| Coins per 10 minutes | 2 | 1--5 | 1 |

The daily goal can never be higher than the daily study limit.

### Daily study limit behavior

-   Session lengths that would pass the limit are switched off.
-   A running session is never interrupted.
-   When no length fits, show "That's plenty for today. Time to play!"
-   The rest of the app stays available.

### Settlement requirements

-   Settle session status, coins, XP, and any new achievement in one
    database transaction.
-   Settlement must be idempotent: one session can be rewarded only once.
-   Use a reward transaction ledger. The balance must always equal the sum
    of its transactions.
-   Purchases are ledger entries too, in the same transaction as the new
    inventory item. The balance can never go below zero.
-   If a backend is added in the future, move authoritative reward
    validation to the server where appropriate.

### Puppy mood

Coco has no happiness meter in the first release. Coco is always content;
the pose shown depends only on what is happening on screen. Do not make
Coco appear sick, abandoned, or distressed, and never require the child to
check in.

### Progression

-   Coins, XP, and levels.
-   Furniture and decoration unlocks.
-   A small set of achievements based on effort, never on streaks.
-   Short, positive celebration moments.

Keep progression transparent and low-pressure. Avoid manipulative streak
mechanics.

------------------------------------------------------------------------

## 10. Study Tools and Activities

### Initial release

Focus on the reliable study timer, subject selection, daily goals, and a
short task list.

Default subjects: Reading, Math, Writing, Homework, and Other.

### Later additions

-   Flashcards.
-   Quizzes.
-   Background music.
-   More study activities.

Do not let these later features delay the core prototype.

### Tasks

A task may include:

-   Title.
-   Optional subject.
-   Completion timestamp.
-   Optional due date in a future iteration.
-   Completion status.

Use simple child-friendly task interactions.

------------------------------------------------------------------------

## 11. Parent Zone and Child Safety

Parent Zone is protected by a 4-digit PIN chosen by the parent.

-   The parent creates the PIN the first time they open Parent Zone. There
    is no default PIN, and it is never shown on screen.
-   Store only a salted hash, using SecureStore. Confirm SecureStore works
    in a SideStore-signed build.
-   After 5 wrong attempts, wait 1 minute before trying again.
-   Setup shows a recovery code for the parent to save outside the app. It
    resets the PIN without deleting study data.
-   This keeps a child out of the settings. It is not strong security, and
    no sensitive data should depend on it.

### Parent controls

Initial settings may include:

-   Daily study limit.
-   Daily coin/reward limit.
-   Reward values.
-   Sound enabled/disabled.
-   Notifications.
-   Study goals.
-   Progress reports.
-   Backup and restore, using a file saved to the Files app.

### Safety and privacy requirements

-   Do not collect unnecessary personal information.
-   No public profile.
-   No chat or contact with strangers.
-   No ads.
-   No in-app purchases in the initial version.
-   No social sharing by default.
-   Keep data local in the first release.
-   Make parent controls clear and accessible to the parent.
-   Avoid manipulative engagement mechanics.
-   Avoid punishment or guilt-inducing copy.

The app should support healthy stopping points and breaks. It should not
encourage excessive study or play.

------------------------------------------------------------------------

## 12. Local Data Model --- Initial SQLite Schema

Use migrations and repositories. The following is the conceptual initial
schema; refine field types, constraints, indexes, and foreign keys
during implementation.

### Tables

| Table | Main fields |
| --- | --- |
| `app_profile` | `id`, `puppy_name`, `onboarded_at`, `created_at` |
| `app_settings` | `id`, `daily_limit_minutes`, `daily_goal_minutes`, `daily_coin_limit`, `coins_per_ten_minutes`, `sound_enabled`, `notifications_enabled`, `reduced_motion`, `updated_at` |
| `study_subjects` | `id`, `name`, `color`, `icon`, `sort_order`, `archived_at` |
| `study_sessions` | `id`, `subject_id`, `status`, `target_seconds`, `accumulated_seconds`, `started_at`, `last_resumed_at`, `ended_at`, `local_date`, `credited_minutes`, `coin_rate`, `rewarded_at` |
| `puppy_progress` | `id`, `total_xp` |
| `reward_transactions` | `id`, `type`, `amount`, `reference_type`, `reference_id`, `local_date`, `created_at` |
| `inventory` | `id`, `catalog_item_id`, `acquired_at` |
| `room_layout` | `id`, `inventory_id` (unique), `room`, `x`, `y`, `flipped`, `z_index` |
| `user_achievements` | `achievement_id`, `unlocked_at` |
| `tasks` | `id`, `title`, `subject_id`, `completed_at`, `created_at` |

Notes:

-   Session statuses are `running`, `paused`, `completed`,
    `finished_early`, and `discarded`.
-   Allow only one `running` or `paused` session, enforced by a unique
    partial index.
-   Add a unique constraint on `type`, `reference_type`, and
    `reference_id` in `reward_transactions`. This prevents duplicate
    rewards.
-   Calculate the coin balance, level, daily totals, and weekly summaries
    from sessions, transactions, and total XP. Do not store separate copies
    unless a measured performance problem requires it.
-   Keep the furniture catalog and achievement definitions in typed code.
    Their drawings ship with the app, so they do not need tables.
-   Archive subjects instead of deleting them, so old sessions keep their
    subject.
-   The PIN hash lives in SecureStore, not SQLite, and is not exported.
-   Create each table in the phase that first needs it.

### Database engineering rules

-   Add primary keys, foreign keys, constraints, and indexes as
    appropriate.
-   Store timestamps in UTC. Store the local calendar date separately and
    use it for daily totals and limits.
-   Use migrations from the beginning.
-   Wrap related changes in transactions.
-   Keep repositories responsible for SQL.
-   Keep business rules in services/domain logic.
-   Add tests for session completion, reward settlement, daily
    summaries, and duplicate prevention.
-   Seed a small set of sensible default subjects and initial
    configuration.

------------------------------------------------------------------------

## 13. Proposed Repository Structure

Use one Expo app at the repository root. Do not create a monorepo, an admin
app, or shared packages. Create folders only when there is code for them.

``` text
puppy-study/
  .github/workflows/
    checks.yml             # Type check, lint, tests (Linux)
    build-ipa.yml          # Unsigned IPA (macOS, manual trigger)
  src/app/                 # Expo Router routes only; thin files
    _layout.tsx
    index.tsx
    onboarding/
      welcome.tsx
      puppy-name.tsx
      first-room.tsx
    (main)/
      _layout.tsx
      home.tsx
      focus.tsx            # Focus setup
      progress.tsx
      activities.tsx
      collection.tsx
    session/
      active.tsx
      complete.tsx
    room/
      arrange.tsx
    parent/
      pin.tsx
      index.tsx
    dev/
      gallery.tsx          # Coco and component gallery, dev only
  src/                     # Everything that is not a route
    modules/
      companion/           # Coco artwork, poses, animation
      room/                # Room canvas, furniture, catalog, layout
      focus/               # Timer and sessions
      rewards/             # Coins, XP, levels, achievements
      progress/
      tasks/
      parent/
    components/            # Shared UI and layout
    database/
      migrations/
      repositories/
      client.ts
    theme/
    utils/
  assets/
    fonts/
    sounds/
  design/                  # Prototype and design documents
  docs/
  package.json
  README.md
```

### Module conventions

A module may contain:

``` text
module-name/
  components/
  hooks/
  services/
  stores/
  types/
  constants/
  index.ts
```

Only create these subfolders when there is real code for them.

------------------------------------------------------------------------

## 14. Development Roadmap

The roadmap is intentionally incremental. Do not implement all features
at once.

### Phase 0 --- Foundation

**Estimate:** 3--5 days.

Tasks:

-   Initialize Git, and an Expo + TypeScript project.
-   Configure Expo Router.
-   Configure iPad landscape-first layout and portrait support.
-   Set up theme and design tokens from the prototype.
-   Set up Zustand.
-   Set up SQLite and the first migration.
-   Create the GitHub Actions checks and unsigned IPA workflows.
-   Install the IPA on the iPad through SideStore.
-   Prove layered SVG animation with one simple Coco test.
-   Create core reusable UI primitives.
-   Create initial documentation.

Acceptance criteria:

-   GitHub Actions produces an IPA that installs and opens through
    SideStore on the owner's iPad.
-   Installing a second build over the first keeps saved SQLite data.
-   A daily development method works from Windows to the iPad.
-   Landscape and portrait layouts render without major breakage.
-   SQLite initializes and runs a migration.
-   The SVG animation test runs smoothly on the iPad.
-   TypeScript, lint, and test checks pass.

Steps on the iPad need the owner. Claude Code must hand these over with
clear instructions and wait for the result.

### Phase 1 --- Coco and Room Prototype

**Estimate:** 1--2 weeks.

Tasks:

-   Port Coco's artwork from the prototype and refine it.
-   Implement `PuppyAvatar` with SVG and Reanimated.
-   Implement idle, curious, studying, happy, and sleeping activities.
-   Implement tap-to-pet reaction.
-   Port the default room background and three starter furniture items.
-   Display Coco in the room on Home.
-   Build onboarding: welcome, name the puppy, first room.
-   Add basic navigation, including the portrait layout.
-   Add the development gallery screen.

Acceptance criteria:

-   The owner approves Coco's look and movement.
-   Coco is visually consistent across activities.
-   Animations transition correctly.
-   Tap-to-pet works.
-   Reduced motion shows static poses.
-   Room composition is usable on landscape and portrait.
-   App remains responsive on a physical iPad.

**Critical milestone:** Do not build the full game economy or room
editor before the character prototype feels good.

### Phase 2 --- Focus Timer

**Estimate:** Approximately 1 week.

Tasks:

-   Focus setup with subject and duration selection.
-   Countdown timer.
-   Pause, resume, and finish early with confirmation.
-   Persistent session state.
-   Background and restart recovery.
-   Completion screen, without coins yet.
-   Local notification when the countdown ends.

Acceptance criteria:

-   Timer remains accurate across app backgrounding and restart.
-   Paused time is excluded.
-   Finishing early counts whole minutes; under one minute is discarded.
-   A session cannot complete twice.
-   A countdown that ends while the app is closed completes on relaunch.
-   Session data persists correctly.

### Phase 3 --- Rewards and Progression

**Estimate:** 4--6 days.

Tasks:

-   Reward transaction ledger and coin balance.
-   XP and levels.
-   Daily goal, study limit, and coin limit, using default values.
-   Coins on the completion screen, with the celebrating activity.
-   Simple Progress screen.
-   Initial achievements.

Acceptance criteria:

-   Rewards match configured rules.
-   Duplicate rewards are impossible.
-   Coin balance always equals the sum of transactions.
-   Daily limits are respected.
-   Progress shows correct totals, including around midnight.
-   No punitive pet state is introduced.

### Phase 4 --- Room Customization

**Estimate:** 1--2 weeks.

Tasks:

-   Furniture catalog.
-   Inventory.
-   Select and drag furniture.
-   Turn around, put away, save, and cancel.
-   Floor and wall zones, and depth ordering.
-   Save/load room layout.
-   Purchase using earned coins.

Acceptance criteria:

-   Furniture can be moved and placed.
-   Positions persist across restarts.
-   Layout works across orientations.
-   Invalid positions are handled.
-   Inventory and coin transactions remain consistent.

### Phase 5 --- Study Tools and Parent Zone

**Estimate:** 1--2 weeks.

Tasks:

-   Task list on the Activities screen.
-   Parent PIN setup, protection, and recovery.
-   Parent settings for limits, goal, and coin rate.
-   Weekly summary for parents.
-   Sound and notification controls.
-   Backup and restore to a file.

Acceptance criteria:

-   Parent Zone is protected.
-   Parent settings persist.
-   A backup restores correctly after deleting and reinstalling the app.
-   Child-facing screens remain simple.
-   Daily limits and reward settings are applied consistently.

### Phase 6 --- Polish and Release

**Estimate:** 1--2 weeks.

Tasks:

-   Performance optimization.
-   Landscape and portrait testing.
-   Accessibility and reduced-motion support.
-   Sound design.
-   Error handling.
-   Upgrade testing with real saved data.
-   App icon and launch screen.
-   Physical iPad testing.
-   Final IPA and a short install/refresh guide for the owner.

Acceptance criteria:

-   No critical crashes.
-   Timer and reward logic pass tests.
-   Main flows work on physical iPad.
-   UI is usable in both orientations.
-   Child safety and privacy requirements are met.

### Overall estimate

Approximately **6--11 weeks** for a polished first release, including
Coco's artwork and animation. A smaller playable prototype should be
delivered much earlier.

Estimates are planning assumptions, not commitments. Re-estimate after
Phase 0 and Phase 1.

------------------------------------------------------------------------

## 15. Testing Strategy

### Unit tests

Prioritize:

-   Timer calculations.
-   Pause/resume logic.
-   Session completion.
-   Reward calculation.
-   Duplicate reward prevention.
-   Daily goal calculations.
-   Coin ledger consistency.
-   Normalized room positioning.

### Integration tests

-   SQLite migrations.
-   Repository operations.
-   Session persistence and recovery.
-   Reward settlement transaction.
-   Inventory purchase/unlock flow.
-   Room layout save/load.

### Device testing

Test on a physical iPad for:

-   Landscape.
-   Portrait.
-   Safe areas.
-   Drag gestures.
-   Coco animation performance.
-   Updating the app through SideStore without losing data.
-   App background and foreground, and the screen locking mid-session.
-   Force-close and relaunch during a timer.
-   Sound and notification behavior.
-   Reduced-motion settings.

### Manual acceptance checks

-   A child can start a study session without navigating confusing
    menus.
-   The app gives positive feedback without pressure.
-   Coco never becomes distressed because of inactivity.
-   A parent can find and adjust the relevant settings.
-   No reward can be claimed twice for one session.
-   Room layout remains usable after orientation changes.

------------------------------------------------------------------------

## 16. Engineering Standards for Claude Code

1.  Inspect the existing repository before changing anything.
2.  The repository starts with only design files and documents. Initialize
    the project using the stack above.
3.  Do not overwrite existing user work without explaining the change
    and preserving it.
4.  Use TypeScript strict mode where practical.
5.  Keep components small and focused.
6.  Keep UI separate from domain logic and persistence.
7.  Do not put SQL in screens or UI components.
8.  Use migrations for schema changes.
9.  Use transactions for multi-step writes.
10. Add tests for important business rules.
11. Avoid unnecessary dependencies.
12. Avoid premature abstractions, microservices, and backend
    infrastructure.
13. Create original artwork for Coco, the room, and items as vector
    components, based on the approved prototype. The owner approves art
    before it is final.
14. Do not copy Study Bunny's artwork, branding, copy, or distinctive
    UI.
15. Document setup commands and environment requirements.
16. Run type checks, linting, and relevant tests after each meaningful
    change.
17. Report failures honestly; do not claim a feature works unless it has
    been tested.
18. Keep the app buildable at the end of every phase.
19. Do not silently change product decisions. Explain trade-offs and ask
    only when a decision is genuinely blocking.
20. Prioritize a working, polished core experience over feature count.

------------------------------------------------------------------------

## 17. Instructions for Claude Code --- How to Start

Treat this document as the current product and engineering source of
truth. The screens are already designed: recreate the prototype in React
Native instead of redesigning it. Do not reuse its HTML or runtime code
directly.

### First task

1.  Inspect the repository and report its current state.
2.  Identify existing files, dependencies, scripts, and any
    implementation already present.
3.  Compare the current repository with this brief.
4.  Propose a concise implementation plan for **Phase 0 only**.
5.  Identify any compatibility risks, especially SVG animation, the
    unsigned IPA build, and SideStore installation.
6.  Create or update the documentation under `docs/` so it reflects this
    brief.
7.  Implement Phase 0 only.
8.  Run the relevant checks and report the exact results.
9.  Do not begin Phase 1 until Phase 0 is complete and the user
    explicitly approves moving forward.

### Required Phase 0 deliverables

-   Working Expo + TypeScript foundation.
-   Expo Router configured.
-   Landscape-first iPad layout with portrait support.
-   Theme tokens and basic UI primitives.
-   Zustand configured.
-   SQLite initialized with an initial migration.
-   GitHub Actions workflow producing an unsigned IPA.
-   Layered SVG animation test, checked on the iPad by the owner.
-   README with setup and run instructions.
-   Documentation files for product requirements, architecture,
    database, game design, animation, UI guidelines, roadmap, and
    testing.

### Claude Code final report format

At the end of Phase 0, report:

1.  **What was inspected**
2.  **What was implemented**
3.  **Files created or modified**
4.  **Dependencies added and why**
5.  **Commands to install and run**
6.  **Checks and tests executed**
7.  **Actual results and any failures**
8.  **Known limitations or blockers**
9.  **Recommended next step**

Do not claim the app has been tested on a physical iPad unless it
actually has.

------------------------------------------------------------------------

## 18. Decisions to Revisit Later

These are intentionally deferred and should not block the initial
prototype:

-   Cloud backup and cross-device sync.
-   Supabase or another backend.
-   Multiple child profiles.
-   App languages other than English.
-   Break timer and stopwatch.
-   Paid Apple Developer account, which removes the 7-day refresh.
-   More puppy characters.
-   Additional room themes.
-   More furniture and accessories.
-   Advanced room collision and snapping rules.
-   Richer flashcards and quiz functionality.
-   Music and sound library.
-   Parent reporting beyond basic summaries.
-   App Store release and broader distribution.

When revisiting these, evaluate privacy, child safety, maintenance cost,
and whether the feature improves the core study experience.

Plans for several of these are in `docs/NEXT_PHASES.md`.

------------------------------------------------------------------------

## 19. Definition of a Successful First Prototype

The first meaningful prototype is successful when:

-   The app launches on an iPad.
-   Coco appears in a cozy room.
-   Coco has working idle, curious, studying, happy, and sleeping
    animations.
-   The child can tap Coco and receive a positive reaction.
-   The child can start, pause, resume, and complete a study session.
-   The timer survives backgrounding and app restart.
-   A valid completed session earns the correct reward exactly once.
-   The child can see simple progress.
-   The interface works in landscape and portrait.
-   The app works offline.
-   It installs and updates through SideStore without losing data.
-   The experience feels calm, welcoming, and easy to understand.

**Build the smallest complete experience first: Coco + room + reliable
focus timer + positive reward. Everything else comes after that
foundation is proven.**
