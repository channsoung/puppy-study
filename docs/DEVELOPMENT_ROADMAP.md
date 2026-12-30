# Development roadmap

Details and acceptance criteria are in section 14 of the
[master brief](../puppy-study-claude-master-brief.md). Each phase needs the
owner's approval before the next begins.

| Phase | Goal | Status |
| --- | --- | --- |
| 0 | Foundation | Built. iPad checks waiting |
| 1 | Coco and the room | Built. iPad checks and art approval waiting |
| 2 | Focus timer | Built. iPad checks waiting |
| 3 | Rewards and progress | Built. iPad checks waiting |
| 4 | Room customization | Built. iPad checks waiting |
| 5 | Tasks, Parent Zone, and backup | Built. iPad checks waiting |
| 6 | Polish and release | Built. iPad checks waiting |
| 7 | Setup and personalization | Built. Device checks waiting |
| 8 | Wardrobe, wallpapers, and 15 items | Built. Device checks waiting |
| 9 | 15 more items, and items that react | Built. Device checks waiting |
| 10 | A garden, and study trophies | Built. Device checks waiting |
| 11 | Cloud backup and sync | Steps 1 and 2 built. Device checks waiting |
| 12 | Better timer, to-do list, and calendar | Built. Device checks waiting |
| 13 | Flashcards | Built. Device checks waiting |
| 14 | Android phones and tablets | Built. First build and device checks waiting |

## Phase 0 checks on the iPad

- [x] The IPA installs through SideStore and opens.
- [ ] Coco's movement is smooth.
- [ ] Landscape and portrait both look right.
- [ ] "Less movement" stops Coco and stays on after reopening the app.
- [ ] A second build installed over the first keeps the puppy's name and the
      "Less movement" switch.
- [ ] A daily development method works, either Expo Go or a development build.

## Phase 1 checks on the iPad

- [ ] Welcome, naming, and first room work, and the keyboard does not cover the
      name field or button in either orientation.
- [ ] Tapping Coco gives a happy reaction, then Coco settles.
- [ ] Turning the iPad keeps Coco and the furniture in view.
- [ ] Settings > See every pose: the owner approves how Coco looks and moves.

From Phase 6, "See every pose" is only in development builds.

## Phase 2 checks on the iPad

- [ ] The countdown is right after locking the iPad for a few minutes.
- [ ] The countdown is right after swiping the app closed and opening it again.
- [ ] A session that ends while the app is closed shows its result once.
- [ ] Allowing notifications gives one message when time is up. Pausing or
      finishing early cancels it.
- [ ] The timer works the same when notifications are not allowed.
- [ ] The screen stays on while the timer runs.

## Phase 3 checks on the iPad

- [ ] A finished session shows its coins, and the same number is added at the
      top of the screen.
- [ ] Closing the app on the result screen and opening it again does not add the
      coins twice.
- [ ] Progress shows the right minutes today, and the next day starts at 0.
- [ ] Lengths that would pass 60 minutes in a day are switched off.
- [ ] Installing over an earlier build keeps past sessions and pays them.

## Phase 4 checks on the iPad

- [ ] Dragging feels smooth, and the item stays under the finger.
- [ ] Small things such as the ball are easy to pick up.
- [ ] A second finger on the screen does not make an item jump.
- [ ] The saved room is the same after closing the app and after turning the
      iPad.
- [ ] Buying takes the right number of coins, once.
- [ ] VoiceOver can move an item with its actions.

## Phase 5 checks on the iPad

- [ ] A PIN can be created, and it still works after closing the app and after
      installing a newer build over this one. This confirms SecureStore works
      in a SideStore-signed build.
- [ ] Leaving the app while Parent Zone is open locks it.
- [ ] The recovery code sets a new PIN.
- [ ] "Save a backup" can save to the Files app and iCloud Drive.
- [ ] After saving a backup, deleting the app, and installing it again, the
      backup brings everything back. Check that the file is really in Files
      before deleting the app.
- [ ] The chime plays when time is up, and stays quiet when the iPad is muted.
- [ ] The keyboard does not cover the new task or recovery code boxes.

## Phase 6 checks on the iPad

- [ ] The icon and launch screen show Coco, and look sharp.
- [ ] The app still runs smoothly after 30 minutes of use.
- [ ] With larger text turned on in iPadOS, every screen is still usable.
- [ ] VoiceOver can start, pause, and finish a session.
- [ ] Sounds are soft, stay quiet when muted, and do not stop music.
- [ ] Installing this version over an earlier one keeps everything.

## Phase 7 and 8 checks on the iPad and an iPhone

- [ ] Installing over an earlier version opens setup once, without the grown-ups
      step, and coins, items, and progress are all still there.
- [ ] A new install goes through all six steps, and the gift is in the room.
- [ ] The keyboard does not cover the nickname or puppy's name.
- [ ] On an iPhone, every screen fits, and nothing is under the camera or the
      bar at the bottom.
- [ ] Coco's clothes look right in every pose and move with the head.
- [ ] Buying clothes, a wallpaper, and an item takes the right number of coins,
      once.
- [ ] The room stays smooth with many items in it.
- [ ] Changing the nickname, favorites, and Coco's look later works.

## Phase 9 checks on the iPad and an iPhone

- [ ] Every item moves smoothly when tapped, and ends where it started.
- [ ] The lamps light up and switch off, and buttons stay easy to read.
- [ ] Coco walks to the bed, naps, and comes back, also when tapped early.
- [ ] Music and drum sounds are soft, and silent when Sound is off or the device
      is muted.
- [ ] With Less movement on, nothing bounces.

## Phase 10 checks on the iPad and an iPhone

- [ ] After updating, the bedroom looks the same, and earned badges have their
      trophies under Arrange room.
- [ ] Below level 5, tapping Garden makes Coco say when it opens.
- [ ] Moving something to the garden takes it out of the bedroom, and both rooms
      are the same after closing the app.
- [ ] A new badge shows its trophy on the result screen.

## Phase 11 checks on the iPad and an iPhone

First set up the [online storage](SYNC_DESIGN.md).

- [ ] On the child's device, turn on Online family, save the code, and choose "A child
      studies here". It says when it last synced.
- [ ] On the parent's phone, sign in, paste the code, and choose "Only a parent". The
      child's list appears.
- [ ] Add, edit, move, and remove tasks on the phone. The child's device shows them the
      next time the app is opened.
- [ ] In airplane mode, the child can still study and tick tasks. They sync later.
- [ ] Under Earlier backups, today is listed.

## Lock screen countdown checks

When SideStore asks about app extensions, keep them. The countdown is one, and it uses
one more of the free account's 10 App IDs a week.

- [ ] Start a session and lock the device. The lock screen shows the subject and counts down.
- [ ] On an iPhone with a Dynamic Island, it also counts down there.
- [ ] Pause and lock. It says Paused, and the time stands still. Resume continues it.
- [ ] When time is up, the message arrives, and the countdown says Done.
- [ ] Open the app. The countdown goes away.

## Phase 14 checks on an Android device

- [ ] The APK installs and opens, and the icon shows Coco's whole face.
- [ ] A second build installs over the first and keeps everything.
- [ ] On a phone the app stays upright. On a tablet it turns.
- [ ] Nothing is under the camera, the status bar, or the buttons at the bottom.
- [ ] Coco and dragging items are smooth.
- [ ] Start a session and allow notifications. The countdown shows in the
      notifications and on the lock screen, and stands still while paused.
- [ ] With the screen off, the message arrives when time is up.
- [ ] The keyboard does not cover the box being typed in: setup, Settings, and
      Parent Zone.
- [ ] Back goes one step back in setup, and to Home from Arrange room.
- [ ] Save a backup to Google Drive, then restore it. Parent Zone stays open
      while choosing the file, and locks after leaving the app.
- [ ] Sounds are silent when the device is on silent or vibrate.
- [ ] Online family works between an Android device and an iPhone or iPad.

## Phase 12 checks on a device

- [ ] Take a break with the screen off. The message arrives after five minutes.
- [ ] Ending the break early means no message arrives.
- [ ] "Study again" starts a new countdown, also on the lock screen.
- [ ] A task that repeats every day is open again the next morning.
- [ ] A day or repeat chosen by a parent online reaches the child's list, and
      the other way round.
- [ ] Updating from 1.5.0 keeps the tasks and their order.
- [ ] The stopwatch counts up on the lock screen, and stands still while paused.
- [ ] Each study sound is pleasant and repeats without a gap. It stops on pause, and
      starts again after leaving and opening the app.
- [ ] Correcting study time in Parent Zone changes Progress, and coins stay.

## Phase 13 checks on a device

- [ ] The keyboard's Next key goes from the front to the back of a card, and Done adds
      it and is ready for the next one.
- [ ] The keyboard does not cover the boxes while adding or editing a card.
- [ ] Cards turn over smoothly, and change at once with Reduce Motion on.
- [ ] A long question fits on the card on an iPhone.
- [ ] A restored backup has the cards.

## Next

Phase 11 step 3 is planned in [next phases](NEXT_PHASES.md).
