# Puppy Study design overview

Dec 29, 2026 · @Soung

## Summary

Puppy Study is an iPad study companion for children. A Corgi puppy named Coco keeps the child company through a timed session, and each session earns coins that furnish Coco’s room.

The [design](https://claude.ai/artifact/FdVTogzMkirJcYmx4p7Lhv) holds a [playable prototype](https://claude.ai/artifact/FdVTogzMkirJcYmx4p7Lhv#play-Main), 12 landscape screens, 4 portrait screens and a design system sheet.

![Diagram: Study time earns coins, and coins furnish the room (The main loop · 6 screens)](images/chart-6c200a78a56c80b9.png)

+ Home · Coco in the room
+ Focus setup · Subject and time
+ Focus session (highlighted) · Coco reads along
+ Session complete · Coins and points
+ Collection · Spend coins
+ Arrange room · Place the new item
+ Home → Focus setup
+ Focus setup → Focus session
+ Focus session → Session complete
+ Session complete → Collection
+ Collection → Arrange room
+ Arrange room → Home

Continue on Session complete returns to Home. The child opens Collection from the navigation when ready to spend coins.

## Screens

The first run takes three steps: Welcome, name the puppy, then enter the room. After that, five navigation items lead everywhere: Home, Focus, Progress, Activities and Collection.

| Screen | What it shows | What the child or parent can do |
| --- | --- | --- |
| [Welcome](https://claude.ai/artifact/FdVTogzMkirJcYmx4p7Lhv#artboard-Main) | “A puppy to study with”, with Coco outdoors | Tap Let’s begin |
| [Name your puppy](https://claude.ai/artifact/FdVTogzMkirJcYmx4p7Lhv#artboard-NamePuppy) | A name field filled in with Coco | Keep or change the name, up to 12 characters |
| [First room](https://claude.ai/artifact/FdVTogzMkirJcYmx4p7Lhv#artboard-FirstRoom) | Coco greeting the child in the room | Enter the room |
| [Home](https://claude.ai/artifact/FdVTogzMkirJcYmx4p7Lhv#artboard-Home) | The full room, coins, level and settings | Pet Coco, tap furniture, start studying, arrange the room |
| [Focus setup](https://claude.ai/artifact/FdVTogzMkirJcYmx4p7Lhv#artboard-FocusSetup) | Five subjects and four session lengths | Pick one of each and start |
| [Focus session](https://claude.ai/artifact/FdVTogzMkirJcYmx4p7Lhv#artboard-FocusSession) | A large countdown, with Coco reading | Pause, resume or finish early |
| [Session complete](https://claude.ai/artifact/FdVTogzMkirJcYmx4p7Lhv#artboard-Reward) | Coco cheering, minutes studied, coins and level | Continue to Home |
| [Progress](https://claude.ai/artifact/FdVTogzMkirJcYmx4p7Lhv#artboard-Progress) | Today’s minutes, goal paw prints, last 7 days, subjects | Read only |
| [Activities](https://claude.ai/artifact/FdVTogzMkirJcYmx4p7Lhv#artboard-Activities) | A short to-do list with subject labels | Add, tick off or clear tasks, or study one now |
| [Collection](https://claude.ai/artifact/FdVTogzMkirJcYmx4p7Lhv#artboard-Collection) | Nine room items with a large preview | Filter, buy with coins, put items in the room |
| [Arrange room](https://claude.ai/artifact/FdVTogzMkirJcYmx4p7Lhv#artboard-ArrangeRoom) | The room with a tray of owned items | Drag, turn around, put away, then save or cancel |
| [Parent PIN](https://claude.ai/artifact/FdVTogzMkirJcYmx4p7Lhv#artboard-ParentPin) | A four-digit keypad | Unlock the Parent Zone |
| [Parent Zone](https://claude.ai/artifact/FdVTogzMkirJcYmx4p7Lhv#artboard-ParentZone) | Limits, rewards and a 7-day summary | Change limits, sound and reminders |

Portrait versions are drawn for [Home](https://claude.ai/artifact/FdVTogzMkirJcYmx4p7Lhv#artboard-PortraitHome), [Focus setup](https://claude.ai/artifact/FdVTogzMkirJcYmx4p7Lhv#artboard-PortraitSetup), [Focus session](https://claude.ai/artifact/FdVTogzMkirJcYmx4p7Lhv#artboard-PortraitFocus) and [Progress](https://claude.ai/artifact/FdVTogzMkirJcYmx4p7Lhv#artboard-PortraitProgress). In portrait, the navigation moves from the left side to the bottom.

Settings opens over the main screens. It holds the puppy’s name, sound, a “Less movement” switch, the Parent Zone link and a restart button.

## Study and reward rules

Studied minutes count even when a child stops early.

- **Sessions:** 10, 15, 25 or 30 minutes. Lengths that would pass the daily study limit switch off.
- **Finishing early:** a confirmation appears first. Whole minutes studied still earn coins and count toward progress. A session under one minute is not recorded.
- **Coins:** 2 per 10 minutes by default, rounded, with at least 1 per recorded session until the daily coin limit.
- **Levels:** 1 point per minute studied, and a new level every 100 points.
- **Tone:** Coco never looks sad or disappointed. An early finish says “Nice effort!” and a full session says “Great work!”

Parents can adjust four numbers:

| Setting | Default | Range | Step |
| --- | --- | --- | --- |
| Daily study limit | 60 min | 15–180 min | 15 min |
| Daily goal | 30 min | 10–90 min | 5 min |
| Daily coin limit | 20 coins | 5–60 coins | 5 coins |
| Coins per 10 minutes | 2 | 1–5 | 1 |

### Room items

The desk, chair and bookshelf are owned from the start. The other six cost 78 coins in total.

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

## Visual system

The look is a warm storybook room: cream surfaces, soft pastels, brown outlines and one orange button for the main action. The [design system sheet](https://claude.ai/artifact/FdVTogzMkirJcYmx4p7Lhv#artboard-DesignSystem) shows every part below.

### Coco

Coco is an orange and cream Corgi with a blue spotted bandana, drawn once and reused on every screen.

| Pose | Used for |
| --- | --- |
| Idle | Home |
| Curious | Focus setup |
| Happy | When tapped, first room |
| Study (glasses and a book) | Focus session |
| Celebrate | Session complete |
| Sleep | Rest, never a penalty (not yet on a screen) |

### Color

| Color | Hex | Use |
| --- | --- | --- |
| cream-50 | #FFFCF5 | Surfaces |
| cream-100 | #FFF8EC | Background |
| orange-300 | #F2BE91 | Soft orange |
| orange-400 | #EBA66D | Main action |
| orange-500 | #D98B50 | Pressed |
| peach-200 | #F7C6AA | Reading |
| yellow-200 | #F6D98B | Coins, rewards |
| sage-200 | #B8C9A8 | Writing, done |
| blue-200 | #B9D5E8 | Math, calm |
| lavender-200 | #D6C7E8 | Homework |
| wall-blue | #C9DDE4 | Room wall |
| border-subtle | #EADFD0 | Outlines |
| text-secondary | #855A41 | Supporting text |
| brown-700 | #514137 | Main text |

### Type and controls

- **Fonts:** Nunito for headings and the timer, Nunito Sans for everything else.
- **Sizes:** timer 164, celebration title 46, screen heading 34, section heading 22, body 16–18.
- **Selected choices:** subjects and session lengths get a dark outline and a check mark, never color alone.
- **Touch targets:** at least 44 pt.
- **Corner radius:** 10, 16, 22, 28 and 36.
- **Spacing:** 4, 8, 12, 16, 20, 24, 32, 40, 48 and 64.

## Placeholders in the prototype

The flow works end to end, but these parts are stand-ins:

- **Art:** Coco is labeled temporary art.
- **Starting data:** the prototype opens with 28 coins, level 2 and 15 minutes studied today. Earlier days in Progress are sample data.
- **Parent PIN:** the code is 1234 and is printed on the screen. It is not real protection.
- **Reminders:** the switch saves its setting, but nothing is sent.
- **Timer shortcut:** “Prototype only: jump to the end” skips the wait and counts as a full session.
- **Saving:** the main prototype saves progress in the browser it runs in. The separate screen artboards do not save.
