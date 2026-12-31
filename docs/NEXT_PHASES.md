# Next phases

Plans for after version 1.0.0. The owner approves
each phase before it starts, and the order can change.

## Decisions

- Phases 7 and 8 are approved. Themes for the first 15 items are Cozy Bedroom,
  Garden, and Space.
- The app must also work on an iPhone, held upright. The owner tests there, and
  a parent will use one.
- One parent can have several children later. Each child gets a separate
  database file with the same tables, so no feature needs to know about other
  children. The PIN belongs to the parent. Every child already has a permanent
  random `child_id`, which backups keep and sync will use.
- A parent reviews, adds, edits, reorders, and removes tasks from another device
  (Phase 11), in this app, inside Parent Zone. There is no separate web page.
- A parent's changes appear the next time the child opens the app. They do not
  need to be instant, which keeps sync simple.
- Either parent can do this. Both use the same parent account and PIN, so there
  are no separate roles or permissions.

| Phase | Goal | Status |
| --- | --- | --- |
| 7 | Setup and personalization | Built |
| 8 | Coco's wardrobe, wallpapers, and 15 items | Built |
| 9 | 15 more items, and items that react | Built |
| 10 | A garden, and study trophies | Built |
| 11 | Cloud backup and sync | Steps 1 and 2 built. **Step 3 is the only planned work left** |
| 12 | Better timer, to-do list, and calendar | Built. Not on a device yet |
| 13 | Flashcards | Built. Not on a device yet |
| 14 | Android phones and tablets | Built, before Phase 12. To confirm on a device |

What is tested and what is pending is in the [roadmap](DEVELOPMENT_ROADMAP.md).

## Phase 7: Setup and personalization

Six short steps with large pictures and little typing:

1. Nickname, used in Coco's greetings.
2. Puppy: name, fur color, and bandana color.
3. Room: wall color and floor, with a live preview.
4. Favorite subjects, shown first in Focus.
5. A free gift: one of three items.
6. Grown-ups: PIN and daily goal, or skip for now.

- Every choice can be changed later.
- An existing child sees steps 1 to 5 once, as "Make it yours". Nothing is lost,
  and the starter items stay.

## Phases 8 to 10: More to earn

- Themed sets: Cozy Bedroom, Garden, Space, Ocean, Bakery, and Music.
- Wardrobe for Coco: hats, glasses, bandanas, and costumes.
- Wallpapers and floors.
- Items that react when tapped: the lamp lights up, the ball rolls, and Coco
  naps in the bed.
- Trying an item in the room before getting it.
- Study trophies to place in the room, earned with badges (Phase 10).
- A second room: a garden that opens at level 5 (Phase 10). Pictures and other
  wall items stay in the bedroom. An item stands in one place at a time.

All art is original. Avatar World is a reference for variety only.

## Phase 11: Cloud backup and sync

Steps 1 and 2 are built. How it works and how to set it up is in
[online family](SYNC_DESIGN.md). The three steps:

1. **Automatic backup.** The app sends its existing backup file after a session,
   and keeps several recent copies.
2. **Shared to-do list.** From a phone, a parent reviews each child's tasks, and
   adds, edits, reorders, or removes them. Changes from both sides are kept.
3. **Full sync.** Not built. Several devices share one child's progress, and one parent
   can follow several children.

What step 3 still needs:

- Combine study time, coins, and progress when one child uses two devices.
- Several children on one device, each with a separate database file. Today each child
  needs their own device.
- A parent sees each child's progress from another device. Today they see only the
  to-do lists.
- A parent makes flashcards from another device.
- IDs that are unique across devices for sessions, coins, room items, and cards. Tasks
  already have them.

Rules:

- The app always works offline. The database on the iPad stays the source of
  truth, and sync waits until there is internet.
- It is optional and off until a parent turns it on in Parent Zone.
- The account belongs to the parent. The child has no login.
- Backups are encrypted on the iPad before they are sent.
- An empty or older device never overwrites newer data without asking.
- The parent can delete everything in the cloud.
- This repository is public. Only the publishable key may be in the app, every
  table needs row level security, and secret keys are never committed.

Before building step 3:

- Confirm steps 1 and 2 with two real devices.
- Read Supabase's current terms and privacy policy about children's data.
- Free projects pause after about a week with little activity. The app must cope.

## Phase 12: Better timer, to-do list, and calendar

Step 1, built in version 1.6.0:

- Break timer after a session: five minutes, with a message at the end. It earns
  no coins and has no penalty. Closing the app ends the break.
- "Study again" on the result and break screens, with the same subject and
  length. It is offered only when the time still fits in the day.
- To-do list: edit, remove, reorder, choose a day, or repeat on weekdays. A
  parent can do the same online. A day that has passed is not mentioned, and a
  repeating task that was missed leaves nothing behind.
- Month calendar of study time in Progress. Days without study are plain.

Step 2, built in version 1.7.0:

- Stopwatch: counts up until the child stops it, and stops by itself at the daily
  limit. It earns the same as the timer.
- In Parent Zone: make a session from the last 7 days shorter, remove it, or add
  study time. Correcting never takes back coins, level, or badges. Added time earns
  them as usual, within the coin limit of its day.
- Study sounds: rain, waves, and wind. They play while the timer runs and the app is
  open, and stay quiet when the device is on silent. `scripts/make-study-sounds.js`
  makes them.

## Phase 13: Flashcards

Built in version 1.8.0, under Activities:

- Sets of cards with a front and back, made by the child or a parent on the same
  device. Up to 50 sets, with 60 cards in each. Backups include them.
- Practice with "I knew it" and "Still learning". A card that is still being learned
  comes back after three others, and comes first next time. There is no score, no
  clock, and the child can stop at any card.
- Practice earns no coins, because tapping quickly would pay better than studying.

Making cards from another device belongs to Phase 11 step 3.

## Phase 14: Android

The owner chose to do this before Phase 12. It is the same app and the same
code, so later phases reach both kinds of device.

- One APK for phones and tablets with Android 7 or newer, built on GitHub and
  installed directly. There is no store, and no weekly refresh.
- Signed with the owner's own key, kept in GitHub's secrets and outside this
  public repository.
- Phones stay upright, and tablets turn, as on iPhone and iPad.
- The countdown is a quiet notification, which also shows on the lock screen.
- "Time is up" uses an exact alarm, so it arrives on time while the device
  sleeps.
- The back button goes back one step in setup, and to Home from Arrange room,
  the result, and Parent Zone.
- Backups and online family are the same on both, so a parent with an Android
  phone can manage a child on an iPad, and the other way around.
- The app is left out of Android's own backup to Google, because its data stays
  on the device unless a parent chooses otherwise.

Not included: Google Play. It needs a paid account and extra review for
children's apps.

## Ideas with no decision yet

None of these is promised. Each needs the owner's approval first.

- Resizing and rotating items in the room.
- Quizzes with choices to pick from.
- Coco eating and playing.
- Small vibrations when something good happens.
- A fuller progress report for parents.
- Languages other than English.
- More puppies.

## Compared with Study Bunny

From its [tutorial](https://superbyte.site/tutorial), read 2026-12-29.

| Study Bunny | Puppy Study |
| --- | --- |
| Countdown, subjects, early finish, to-do list, shop, dragging items | Built |
| Break timer, repeat session, stopwatch, task editing and reordering, calendar, editing time, study sounds | Built in Phase 12 |
| Flashcards with a self-check | Built in Phase 13 |
| Clothes, backgrounds, animated items, trophies, trying items first | Built in Phases 8 to 10 |
| Cloud save by hand, which can overwrite newer data | Built in Phase 11, automatic and protected |
| Resizing and rotating items | Undecided |
| Ads for coins and carrots | Never |
| Happiness that falls each day | Never. Coco is not sad when the child is away |
| Losing coins for long pauses or being distracted | Never |
| Limited-time items and social media codes | Never |
