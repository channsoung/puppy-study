# Online family (Phase 11)

Steps 1 and 2 are built: automatic backup, and a shared to-do list. It uses
Supabase, chosen by the owner, whose
[terms](https://supabase.com/terms) (section 3e, version 5, December 7, 2026) say
the service is mainly for business and professional use. The app works fully
without it, and stays offline until a parent turns it on.

## Setting it up

1. In the Supabase project, open **SQL Editor**, paste all of
   [supabase/schema.sql](../supabase/schema.sql), and choose **Run**.
2. Under **Authentication**, turn off new sign-ups, so nobody else can make an account.
3. Under **Authentication > Users**, add one user with an email and a strong
   password, and have it confirmed automatically. Both parents use this one.
4. Put the project URL and the **publishable** key in `src/modules/sync/config.ts`.
   Never use a secret key, the `service_role` key, or the database password.
5. In the app, open Parent Zone, then **Online family > Turn on**.

A free project pauses after about a week without use. The app then says so, and
keeps working offline. To wake it, sign in at supabase.com, open the project, and
choose Resume project.

To try it on a computer, set `EXPO_PUBLIC_SYNC_URL` and `EXPO_PUBLIC_SYNC_KEY` in
`.env.local`, which Git ignores.

## What is stored online

| Stored | Can the service read it? |
| --- | --- |
| Parent's sign-in email | Yes |
| When something was saved, its size, and the internet address used | Yes |
| Random IDs for the child, backups, and tasks | Yes, but they say nothing about the child |
| Child's nickname and puppy's name | No. Encrypted on the device |
| Backups: progress, coins, room, names, and tasks | No. Encrypted on the device |
| To-do list: titles, subjects, order, and done or not | No. Encrypted on the device |

The Parent PIN and the family code are never sent.

## How it works

- **Family code.** The first device makes a random 128-bit key and shows it as 28
  letters and digits, two of which catch typing mistakes. A parent shares it to the
  other device and pastes it once. The child never needs it. A birthday is not used,
  because it can be guessed, and then the encryption would protect nothing.
- **If the code is lost,** any device that has it shows it again in Parent Zone. If
  every device is lost too, nobody can open the online copy. "I lost it" deletes
  everything online and starts again with a new code.
- **Two kinds of device.** "A child studies here" sends backups and shares its list.
  "Only a parent" shows every child's list, and keeps nothing on the device.
- **When it syncs:** when the app opens, after a session, and a few seconds after the
  list changes. If that fails, it tries again next time.
- **Tasks:** the words and place have one time, and the tick has another. The newest of
  each wins, so a parent's edit never undoes a tick. A removed task leaves a marker
  for 60 days, so it does not come back.
- **Days and repeats** are part of the words. Versions before 1.6 don't know them. If
  such a version ticks a task, the day is kept. If it edits the task, the day is lost.
  So every device in a family should have the same version.
- **Backups:** one a day, for the 14 newest days with changes. Restoring always asks first.
- **Several children** work already: each has their own backups and list.
- **Deleting:** "Delete online data" removes everything online. Other devices then stop
  syncing by themselves. What is on each device stays.

One child should study on one device at a time. Coins and progress move with a
restored backup, but two devices do not combine them yet. That is step 3.
