# Puppy Study

A cozy iPad study companion for children, with a Corgi puppy named Coco.
It works offline, has no ads or accounts, and keeps its data on the iPad.

**Status:** Phase 4, the furniture shop and room arranging. See the [roadmap](docs/DEVELOPMENT_ROADMAP.md).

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

1. On GitHub, open **Actions > Build IPA > Run workflow**.
2. When it finishes, download the `PuppyStudy` file at the bottom of the run
   page. You must be signed in to GitHub.
3. Unzip it to get `PuppyStudy.ipa`, and save that to the Files app on the iPad.
4. In SideStore, open **My Apps**, tap **+**, and choose the IPA.

SideStore needs its VPN turned on to install or refresh apps. With a free Apple
account, refresh the app at least every 7 days.

**Install updates over the existing app. Deleting the app erases its data.**

## Documents

- [Master brief](puppy-study-claude-master-brief.md): product rules and build order
- [Approved prototype](design/) and design system
- [Technical documents](docs/)
