#!/usr/bin/env bash
# Used by the Build APK workflow. Installs the APK, opens it, and fails if it crashes.
set -euo pipefail

apk=$1
app=com.channsoung.puppystudy
image='system-images;android-35;google_apis;x86_64'
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
mkdir -p emulator

# Lets the emulator use the machine's own processor, which is much faster.
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm.rules > /dev/null
sudo udevadm control --reload-rules
sudo udevadm trigger --name-match=kvm

(yes || true) | sdkmanager --licenses > /dev/null
sdkmanager --install emulator platform-tools "$image" > /dev/null
echo no | avdmanager create avd --force --name phone --device pixel_6 --package "$image"
emulator -avd phone -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect > emulator/emulator.log 2>&1 &
timeout 300 adb wait-for-device shell 'until [ "$(getprop sys.boot_completed)" = 1 ]; do sleep 2; done'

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
