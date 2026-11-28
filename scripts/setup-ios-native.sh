#!/usr/bin/env bash
# setup-ios-native.sh — Setup iOS development & xtool deployment on Linux
#
# Prerequisites:
#   - Linux with usbmuxd
#   - Physical iPhone connected via USB (Developer Mode enabled)
#   - Apple Developer account or free Apple ID

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

echo "=============================================="
echo "  🚀 AngNative iOS & xtool Environment Setup"
echo "=============================================="

# 1. Check usbmuxd
echo "--> Checking usbmuxd..."
if command -v usbmuxd &> /dev/null; then
    echo "    ✓ usbmuxd is installed ($(command -v usbmuxd))"
else
    echo "    ⚠️ usbmuxd not found. Install it via your package manager:"
    echo "       Fedora: sudo dnf install -y usbmuxd libimobiledevice"
    echo "       Ubuntu/Debian: sudo apt update && sudo apt install -y usbmuxd libimobiledevice6"
fi

# Ensure usbmuxd service is active if systemctl is available
if [ -d /run/systemd/system ] && command -v systemctl &> /dev/null; then
    if systemctl is-active --quiet usbmuxd; then
        echo "    ✓ usbmuxd service is active"
    else
        echo "    ℹ️ Starting usbmuxd service..."
        sudo systemctl start usbmuxd 2>/dev/null || echo "    (Could not auto-start usbmuxd. Run: sudo systemctl start usbmuxd)"
    fi
elif pgrep -x usbmuxd > /dev/null; then
    echo "    ✓ usbmuxd daemon is currently running"
else
    echo "    ℹ️ usbmuxd daemon not running. To start: sudo usbmuxd -u"
fi

# 2. Check Swift
echo "--> Checking Swift toolchain..."
if command -v swift &> /dev/null; then
    echo "    ✓ Swift found: $(swift --version | head -n 1)"
else
    echo "    ⚠️ Swift is not installed in PATH."
    echo "       Download Swift 6.0+ for Linux: https://swift.org/install/linux"
fi

# 2b. Check Rust (the canonical shell links the unified runtime-bridge archive)
echo "--> Checking Rust toolchain..."
if command -v rustup &> /dev/null; then
    echo "    ✓ rustup found"
    if rustup target list --installed | grep -q '^aarch64-apple-ios$'; then
        echo "    ✓ aarch64-apple-ios target installed"
    else
        echo "    ℹ️ Installing Rust iOS device target..."
        rustup target add aarch64-apple-ios || echo "    (install manually: rustup target add aarch64-apple-ios)"
    fi
else
    echo "    ⚠️ rustup not found — needed to build libangnative_runtime_bridge.a"
    echo "       Install from https://rustup.rs"
fi

# 3. Check xtool
echo "--> Checking xtool..."
if command -v xtool &> /dev/null; then
    echo "    ✓ xtool is installed: $(xtool --help 2>&1 | head -n 1)"
else
    echo "    ⚠️ xtool not found in PATH."
    echo "       Installing xtool AppImage for $(uname -m)..."
    INSTALL_DIR="${HOME}/.local/bin"
    mkdir -p "${INSTALL_DIR}"
    ARCH="$(uname -m)"
    DOWNLOAD_URL="https://github.com/xtool-org/xtool/releases/latest/download/xtool-${ARCH}.AppImage"
    
    echo "       Download target: ${INSTALL_DIR}/xtool"
    echo "       To install manually or with network access:"
    echo "         curl -fL \"${DOWNLOAD_URL}\" -o \"${INSTALL_DIR}/xtool\""
    echo "         chmod +x \"${INSTALL_DIR}/xtool\""
    echo "         export PATH=\"\${INSTALL_DIR}:\$PATH\""
fi

# 4. Check connected iOS devices via USB
echo "--> Checking for connected iOS devices..."
if command -v lsusb &> /dev/null; then
    if lsusb | grep -qi "Apple"; then
        echo "    ✓ Apple device detected on USB bus!"
    else
        echo "    ℹ️ No Apple device currently listed by lsusb."
        echo "       Please plug in your iPhone via USB, unlock it, and tap 'Trust this computer'."
    fi
fi

echo ""
echo "=============================================="
echo "  Next steps to run on your physical iPhone:"
echo "=============================================="
echo "  1. Run 'xtool setup' to register the Darwin/iOS SDK (required by xtool and"
echo "     by the Rust cross-build on Linux)."
echo "  2. Ensure Developer Mode is enabled on your iPhone:"
echo "     Settings > Privacy & Security > Developer Mode -> ON"
echo "  3. Deploy the canonical shell (builds the unified Rust staticlib first):"
echo "     ./scripts/deploy-ios.sh"
echo "     # If the Rust cross-build cannot find the Apple SDK, stage the archive"
echo "     # from a Mac (scripts/build-ios-native.sh device) and use --skip-rust."
echo "=============================================="
