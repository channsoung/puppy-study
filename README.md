# Puppy Study

A cozy study companion for children, with a Corgi puppy named Coco.
It works offline, has no ads, and keeps its data on the device. A parent can turn on an encrypted
[online backup and shared to-do list](docs/SYNC_DESIGN.md). It runs on iPad, iPhone, and Android.

**Status:** Version 1.8.0. Everything planned is built except full sync (Phase 11 step 3). Phases 12 and 13 are not tested on a device yet. See the [roadmap](docs/DEVELOPMENT_ROADMAP.md).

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

## Install on a device

Follow the [install and refresh guide](docs/INSTALL_GUIDE.md).

**Install updates over the existing app. Deleting the app erases its data.**

## Documents

- [Master brief](puppy-study-claude-master-brief.md): product rules and build order
- [Approved prototype](design/) and design system
- [Technical documents](docs/)
