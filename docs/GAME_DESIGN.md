# Game design

Coins, XP, levels, and badges are built. The shop and room are built too. Full rules are in section 9 of the
[master brief](../puppy-study-claude-master-brief.md).

- **Coins:** 2 per 10 minutes by default, at least 1 per session, up to the
  daily limit.
- **XP:** 1 per minute. A new level every 100.
- **Early finish:** whole minutes still count. Under 1 minute is not recorded.
- **Daily study limit:** 60 minutes. Lengths that would pass it are switched
  off, and a running session is never interrupted.
- **Badges:** six, for effort only. None depend on streaks, and none can be
  lost. They are defined in `src/modules/rewards/achievements.ts`.
- **Older sessions:** any session finished before rewards existed is paid once
  after the update.
- **Shop:** 36 room items, 8 things for Coco to wear, 4 wallpapers, and 3 floors
  cost 713 coins in total, about 17 weeks at 30 minutes a day. Coco's fur, the
  bandana colors, 4 walls, and 3 floors are free.
- **Gift:** one of three items is free, once, during setup.
- **Trophies:** each of the six badges also gives a trophy to place. Trophies are
  never for sale.
- **Garden:** a second place to decorate. It opens at level 5, after 400 minutes
  of study, which is about two weeks at 30 minutes a day.
- **Playing:** every item reacts when tapped at Home. Most bounce, hop, or sway.
  Lamps switch on and dim the room, the ball rolls, the rocket takes off, the
  music items play, and Coco naps in the bed for 12 seconds. Playing earns
  nothing and is never saved, so it cannot compete with studying. "Less
  movement" turns off the movement, but not the lamps, sounds, or naps.

Parents can change the daily limit, goal, coin limit, and coin rate in Parent
Zone. Changes apply to sessions that end after the change.
