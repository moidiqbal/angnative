#!/usr/bin/env bash
# package-macos.sh — Build Market Pulse as a native macOS .app (and .dmg).
#
# Usage:
#   ./scripts/package-macos.sh [version]     # default: version from package.json
#
# Produces dist/macos/:
#   Market Pulse.app                  Apple silicon app, ad-hoc signed
#   MarketPulse-<version>-macOS-arm64.dmg
#   MarketPulse-<version>-macOS-arm64.zip
#   SHA256SUMS.txt
#
# The desktop shell is built with the stable toolchain: the pinned nightly
# cannot compile objc2 0.4 (pulled in by winit 0.29) on macOS.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
VERSION="${1:-$(node -p "require('${REPO_ROOT}/package.json').version")}"
OUT_DIR="${REPO_ROOT}/dist/macos"
APP_NAME="Market Pulse"
APP="${OUT_DIR}/${APP_NAME}.app"
ARCH="$(uname -m)"
BASENAME="MarketPulse-${VERSION}-macOS-${ARCH}"

cd "${REPO_ROOT}"

echo "==> Building Angular packages"
for pkg in contract core common platform; do
  pnpm --filter "@angnative/${pkg}" build >/dev/null
done

echo "==> Compiling Market Pulse (AOT -> bundle -> QuickJS bytecode)"
mkdir -p dist/aot
pnpm compile:aot:marketpulse
pnpm bundle:marketpulse
cargo run --release -p angnative-host-engine --bin dump-bytecode -- \
  dist/aot/market-pulse-bundle.js dist/aot/market-pulse-bundle.qjsbc

echo "==> Building desktop shell"
cargo +stable build --release -p angnative-desktop

echo "==> Assembling ${APP_NAME}.app"
rm -rf "${OUT_DIR}"
mkdir -p "${APP}/Contents/MacOS" "${APP}/Contents/Resources"
cp target/release/angnative-desktop "${APP}/Contents/MacOS/MarketPulse"
cp dist/aot/market-pulse-bundle.qjsbc "${APP}/Contents/Resources/"

ICONSET="$(mktemp -d)/MarketPulse.iconset"
mkdir -p "${ICONSET}"
SRC_ICON="crates/angnative-desktop/angnative-desktop.png"
for size in 16 32 128 256 512; do
  sips -z "${size}" "${size}" "${SRC_ICON}" --out "${ICONSET}/icon_${size}x${size}.png" >/dev/null
  sips -z $((size * 2)) $((size * 2)) "${SRC_ICON}" --out "${ICONSET}/icon_${size}x${size}@2x.png" >/dev/null
done
iconutil -c icns "${ICONSET}" -o "${APP}/Contents/Resources/MarketPulse.icns"

cat > "${APP}/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key><string>${APP_NAME}</string>
  <key>CFBundleDisplayName</key><string>${APP_NAME}</string>
  <key>CFBundleIdentifier</key><string>dev.angnative.marketpulse</string>
  <key>CFBundleExecutable</key><string>MarketPulse</string>
  <key>CFBundleIconFile</key><string>MarketPulse</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>${VERSION}</string>
  <key>CFBundleVersion</key><string>${VERSION}</string>
  <key>LSMinimumSystemVersion</key><string>12.0</string>
  <key>LSApplicationCategoryType</key><string>public.app-category.finance</string>
  <key>NSHighResolutionCapable</key><true/>
</dict>
</plist>
PLIST

codesign --force --deep --sign - "${APP}"

echo "==> Creating archives"
ditto -c -k --keepParent "${APP}" "${OUT_DIR}/${BASENAME}.zip"
STAGE="$(mktemp -d)"
cp -R "${APP}" "${STAGE}/"
ln -s /Applications "${STAGE}/Applications"
hdiutil create -volname "${APP_NAME} ${VERSION}" -srcfolder "${STAGE}" \
  -ov -format UDZO "${OUT_DIR}/${BASENAME}.dmg" >/dev/null

(cd "${OUT_DIR}" && shasum -a 256 "${BASENAME}.dmg" "${BASENAME}.zip" > SHA256SUMS.txt)

echo ""
echo "Done:"
ls -lh "${OUT_DIR}"
echo ""
echo "Run:  open \"${APP}\""
