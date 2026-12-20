#!/usr/bin/env bash
# run-marketpulse-ios-simulator.sh — Build Market Pulse for the iPhone
# Simulator, install it, launch it and save a screenshot.
#
# Market Pulse on iOS reuses the Rust shell from crates/angnative-desktop
# (winit + wgpu/Metal, Taffy layout, QuickJS running the Angular AOT bundle).
# The Simulator needs no Apple Developer account: the .app is ad-hoc signed.
#
# Usage:
#   ./scripts/run-marketpulse-ios-simulator.sh [screenshot.png]
#
# Env:
#   IOS_SIM_DEVICE  simulator name or UDID (default: first available iPhone)
#   SKIP_JS=1       reuse dist/aot/market-pulse-bundle.js
#   NO_LAUNCH=1     only build dist/ios-marketpulse/MarketPulse.app
#
# Uses the stable Rust toolchain: the pinned nightly cannot compile objc2 0.4
# (pulled in by winit 0.29) for Apple targets.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
VERSION="$(node -p "require('${REPO_ROOT}/package.json').version")"
OUT_DIR="${REPO_ROOT}/dist/ios-marketpulse"
APP="${OUT_DIR}/MarketPulse.app"
BUNDLE_ID="dev.angnative.marketpulse"
TARGET="aarch64-apple-ios-sim"
SCREENSHOT="${1:-${OUT_DIR}/marketpulse-ios-simulator.png}"
[[ "${SCREENSHOT}" = /* ]] || SCREENSHOT="${PWD}/${SCREENSHOT}"

cd "${REPO_ROOT}"

if [[ "${SKIP_JS:-}" != "1" ]]; then
  echo "==> Compiling Market Pulse (Angular AOT -> JS bundle)"
  for pkg in contract core common platform; do
    pnpm --filter "@angnative/${pkg}" build >/dev/null
  done
  mkdir -p dist/aot
  pnpm compile:aot:marketpulse
  pnpm bundle:marketpulse
fi

echo "==> Building the shell for ${TARGET}"
rustup target add "${TARGET}" --toolchain stable >/dev/null
cargo +stable build --release -p angnative-desktop --target "${TARGET}"

echo "==> Assembling MarketPulse.app"
rm -rf "${APP}"
mkdir -p "${APP}"
cp "target/${TARGET}/release/angnative-desktop" "${APP}/MarketPulse"
cp dist/aot/market-pulse-bundle.js "${APP}/"
for size in 120 180; do
  sips -z "${size}" "${size}" crates/angnative-desktop/angnative-desktop.png \
    --out "${APP}/AppIcon${size}.png" >/dev/null
done
cat > "${APP}/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleIdentifier</key><string>${BUNDLE_ID}</string>
  <key>CFBundleExecutable</key><string>MarketPulse</string>
  <key>CFBundleName</key><string>Market Pulse</string>
  <key>CFBundleDisplayName</key><string>Market Pulse</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>${VERSION}</string>
  <key>CFBundleVersion</key><string>${VERSION}</string>
  <key>CFBundleSupportedPlatforms</key><array><string>iPhoneSimulator</string></array>
  <key>CFBundleIcons</key><dict><key>CFBundlePrimaryIcon</key><dict>
    <key>CFBundleIconFiles</key><array><string>AppIcon120</string><string>AppIcon180</string></array>
  </dict></dict>
  <key>MinimumOSVersion</key><string>17.0</string>
  <key>UIDeviceFamily</key><array><integer>1</integer><integer>2</integer></array>
  <key>UILaunchScreen</key><dict/>
  <key>UIRequiresFullScreen</key><true/>
  <key>UISupportedInterfaceOrientations</key><array><string>UIInterfaceOrientationPortrait</string></array>
</dict>
</plist>
PLIST
codesign --force --sign - "${APP}"

if [[ "${NO_LAUNCH:-}" == "1" ]]; then
  echo "Built ${APP}"
  exit 0
fi

DEVICE="${IOS_SIM_DEVICE:-$(
  xcrun simctl list devices available | sed -n 's/^ *\(iPhone[^(]*\) (.*/\1/p' | head -1 | sed 's/ *$//'
)}"
if [[ -z "${DEVICE}" ]]; then
  echo "ERROR: no available iPhone simulator. Install an iOS runtime in Xcode > Settings > Components."
  exit 1
fi

echo "==> Launching on ${DEVICE}"
xcrun simctl boot "${DEVICE}" 2>/dev/null || true
open -a Simulator 2>/dev/null || echo "(Simulator window app not found; running headless)"
xcrun simctl bootstatus "${DEVICE}" -b >/dev/null
xcrun simctl terminate "${DEVICE}" "${BUNDLE_ID}" 2>/dev/null || true
xcrun simctl install "${DEVICE}" "${APP}"
xcrun simctl launch "${DEVICE}" "${BUNDLE_ID}"

sleep 8
xcrun simctl io "${DEVICE}" screenshot "${SCREENSHOT}" >/dev/null
echo "Screenshot: ${SCREENSHOT}"
