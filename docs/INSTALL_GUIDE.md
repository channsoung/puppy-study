# Install and refresh guide

For the device's owner. For Android, go to [Android](#android). For an iPad or
iPhone, you need SideStore already set up on it.

## Install or update

1. On GitHub, open **Actions > Build IPA > Run workflow**.
2. Wait for it to finish. GitHub sometimes has no free Mac and cancels the job
   after 15 minutes. If so, open the run and choose **Re-run failed jobs**.
3. While signed in to GitHub, download **PuppyStudy** from the bottom of the run
   page. Unzip it to get `PuppyStudy.ipa`, and save that in the Files app.
   Downloads are kept for 30 days.
4. Before an update, open **Settings > Parent Zone > Save a backup**.
5. Turn on SideStore's VPN. In SideStore, open **My Apps**, tap **+**, and choose
   the IPA.

**Install updates over the existing app. Deleting the app erases its data.**

## First time in the app

1. Open **Settings > Parent Zone** and choose the PIN before handing over the
   iPad. Whoever opens it first chooses the PIN.
2. Keep the recovery code outside the app. It is shown once.
3. Save a backup to iCloud Drive, and check that the file is in Files.

## Every week

An app signed with a free Apple account stops opening after 7 days. In
SideStore, tap **Refresh All** before then, with its VPN on. If the app has
already expired, refresh it. Its data is still there, so do not delete it.

## Every month

Save a new backup to iCloud Drive.

## If something goes wrong

| Problem | What to do |
| --- | --- |
| The app does not open | Refresh it in SideStore |
| SideStore says there are too many apps | A free Apple account allows three at a time, including SideStore |
| Forgotten PIN | Parent Zone > Forgot PIN, then enter the recovery code |
| Forgotten PIN and recovery code | Delete the app, install it again, and restore the last backup. Anything since that backup is lost |
| New iPad, or the app was deleted | Install, finish the welcome screens, then Parent Zone > Restore a backup |
| "Something needs a grown-up" | Tap Try again, then close and reopen the app. Do not delete it |
| "This backup is from a newer version" | Install the latest build first |

## Android

### Once: make the signing key

Android installs an update only if it is signed with the same key as the app
already there. This repository is public, so the key is kept outside it.

1. On the PC, in this project's folder, run `npm run android:key`. It makes a
   folder named `puppy-study-android-key` in your user folder.
2. On GitHub, open **Settings > Secrets and variables > Actions > New repository
   secret**. Add two secrets, each with the full content of the file of the same
   name:
   - `ANDROID_KEYSTORE_BASE64`
   - `ANDROID_KEYSTORE_PASSWORD`
3. Copy the folder somewhere private and safe, such as a password manager or a
   USB drive. Never add it to the repository or send it to anyone.

**If the key is lost, updates cannot be installed over the app.** You would have
to save a backup, delete the app, install it again, and restore.

### Install or update

1. On GitHub, open **Actions > Build APK > Run workflow**. It does not need a Mac.
2. Download **PuppyStudy-Android** from the bottom of the run page, and unzip it
   to get `PuppyStudy.apk`.
3. Before an update, open **Settings > Parent Zone > Save a backup**.
4. Put the APK on the device, for example through Google Drive, and open it.
   Android asks once to allow installing from that app. Google Play Protect may
   warn that it does not know the developer.
5. Afterwards, switch that permission off again in the device's settings.

There is no weekly refresh. The app keeps working until you update it.

If Android says the app was not installed because of a conflict, the APK was
signed with a different key. Do not delete the app before saving a backup.
