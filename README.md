# Puppy Study

A cozy iPad study companion for children, with a Corgi puppy named Coco.
It works offline, has no ads, and keeps its data on the device. A parent can turn on an encrypted
[online backup and shared to-do list](docs/SYNC_DESIGN.md). It also works on an iPhone.

**Status:** Version 1.3.0. Phases 0 to 10 are built, and the last device checks are waiting. See the [roadmap](docs/DEVELOPMENT_ROADMAP.md).

## Set up on Windows

You need Node.js 22 and Git.

```powershell
npm install
```

## Run

| Goal | Command |
| --- | --- |
| Preview in a browser | `npm run web` |
| Run on the iPad with Expo Go | `npm start`, then scan the QR code with the Camera app |
| Type check | `npm run typecheck` |
| Lint | `npm run lint` |
| Tests | `npm test` |
| Check library versions | `npm run doctor` |

For Expo Go, the iPad and PC must be on the same Wi-Fi, and Expo Go must
support Expo SDK 58. The browser is only a quick preview. The iPad is the real
test.

## Install on the iPad

Follow the [install and refresh guide](docs/INSTALL_GUIDE.md).

**Install updates over the existing app. Deleting the app erases its data.**

## Documents

- [Master brief](puppy-study-claude-master-brief.md): product rules and build order
- [Approved prototype](design/) and design system
- [Technical documents](docs/)
