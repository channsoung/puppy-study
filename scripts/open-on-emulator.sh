#!/usr/bin/env bash
# Used by the Build APK workflow. Installs the APK, opens it, and fails if it crashes.
set -euo pipefail

apk=$1
app=com.channsoung.puppystudy
image='system-images;android-35;google_apis;x86_64'
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
# Without this, the tool that makes the phone and the emulator can look in different folders.
export ANDROID_AVD_HOME="${RUNNER_TEMP:-/tmp}/avd"
mkdir -p emulator "$ANDROID_AVD_HOME"

not_started() {
  echo "::error::The emulator did not start, so the app was not tested. $1"
  grep -vE '^\s*$' emulator/emulator.log | tail -8 | cut -c1-300 | sed 's/^/::error::/' || true
  exit 1
}

# Lets the emulator use the machine's own processor, which is much faster.
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm.rules > /dev/null
sudo udevadm control --reload-rules
sudo udevadm trigger --name-match=kvm

(yes || true) | sdkmanager --licenses > /dev/null
sdkmanager --install emulator platform-tools "$image" > /dev/null
echo no | avdmanager create avd --force --name phone --device pixel_6 --package "$image"
# The build leaves little free space.
sed -i '/^disk.dataPartition.size/d' "$ANDROID_AVD_HOME/phone.avd/config.ini"
echo 'disk.dataPartition.size=3G' >> "$ANDROID_AVD_HOME/phone.avd/config.ini"
df -h "$ANDROID_AVD_HOME" | tail -1
emulator -avd phone -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 3072 > emulator/emulator.log 2>&1 &
emulator_pid=$!
started=''
for _ in $(seq 1 100); do
  sleep 4
  kill -0 "$emulator_pid" 2> /dev/null || not_started 'It stopped by itself.'
  started=$(timeout 10 adb shell getprop sys.boot_completed 2> /dev/null | tr -d '\r' || true)
  if [ "$started" = 1 ]; then break; fi
done
[ "$started" = 1 ] || not_started 'It took too long.'

adb install "$apk"
adb shell pm grant "$app" android.permission.POST_NOTIFICATIONS
adb logcat -c
adb shell monkey -p "$app" -c android.intent.category.LAUNCHER 1 > /dev/null

# The words on screen, read the way a screen reader does.
words() {
  adb shell uiautomator dump /sdcard/ui.xml > /dev/null 2>&1 || true
  adb shell cat /sdcard/ui.xml 2> /dev/null | tr '>' '\n' | grep -oE '(text|content-desc)="[^"]+"' | cut -d'"' -f2 | sort -u | paste -sd'|' - || true
}
seen=''
for _ in $(seq 1 30); do
  sleep 3
  seen=$(words)
  case "$seen" in *"Let's begin"* | *'Let&apos;s begin'* | *'Let&#39;s begin'*) break ;; esac
done

adb exec-out screencap -p > emulator/screen.png
adb logcat -d > emulator/logcat.txt
echo "::notice::On screen: ${seen:0:400}"
if ! adb shell pidof "$app" > /dev/null || grep -q 'FATAL EXCEPTION' emulator/logcat.txt; then
  grep -A12 'FATAL EXCEPTION' emulator/logcat.txt | head -14 | cut -c1-300 | sed 's/^/::error::/' || true
  echo '::error::The app crashed.'
  exit 1
fi
case "$seen" in
  *'s begin'*) ;;
  *) echo '::error::The welcome screen did not appear.'; exit 1 ;;
esac
adb emu kill > /dev/null || true
