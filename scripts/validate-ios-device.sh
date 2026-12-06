#!/usr/bin/env bash
# validate-ios-device.sh — Validate AngNative on a physical iOS device
#
# This script:
# 1. Verifies prerequisites (xtool, auth, connected device)
# 2. Builds and deploys the canonical shell to the device
# 3. Runs basic validation checks
#
# Prerequisites:
#   - xtool installed and authenticated (`xtool auth login`)
#   - Physical iPhone connected via USB with Developer Mode enabled
#   - Apple Developer account (free or paid)
#
# Usage:
#   ./scripts/validate-ios-device.sh [--udid <device-udid>] [--configuration debug|release]

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
IOS_DIR="${REPO_ROOT}/platforms/ios"

UDID="${UDID:-}"
CONFIGURATION="${CONFIGURATION:-debug}"
SKIP_RUST=0
VERBOSE=0

# Parse args
while [[ $# -gt 0 ]]; do
    case $1 in
        --udid) UDID="$2"; shift 2 ;;
        --configuration) CONFIGURATION="$2"; shift 2 ;;
        --skip-rust) SKIP_RUST=1; shift ;;
        --verbose) VERBOSE=1; shift ;;
        *) echo "Unknown option: $1"; exit 1 ;;
    esac
done

echo "=============================================="
echo "  AngNative Physical iOS Device Validation"
echo "=============================================="
echo "  Configuration: ${CONFIGURATION}"
echo "  UDID: ${UDID:-auto-detect}"
echo "  Skip Rust: ${SKIP_RUST}"
echo ""

# 1. Check xtool
if ! command -v xtool &> /dev/null; then
    echo "ERROR: xtool not found. Run ./scripts/setup-ios-native.sh first."
    exit 1
fi
echo "✓ xtool found: $(xtool --version 2>&1 | head -1)"

# 2. Check xtool auth
echo "--> Checking Apple Developer authentication..."
if ! xtool auth status &> /dev/null; then
    echo "ERROR: Not authenticated with Apple Developer Services."
    echo "Run: xtool auth login --username <your-apple-id>"
    exit 1
fi
echo "✓ Apple Developer authentication OK"

# 3. Check connected devices
echo "--> Checking for connected iOS devices..."
DEVICES_JSON=$(xtool devices --json 2>/dev/null || xtool devices 2>&1)
if [[ -z "${DEVICES_JSON}" ]]; then
    echo "ERROR: No devices found. Connect your iPhone via USB."
    exit 1
fi

# Parse device list (xtool devices outputs JSON with --json or human-readable)
if echo "${DEVICES_JSON}" | grep -q '"udid"'; then
    # JSON output
    if [[ -n "${UDID}" ]]; then
        DEVICE_INFO=$(echo "${DEVICES_JSON}" | grep -A5 "\"udid\": \"${UDID}\"" || true)
        if [[ -z "${DEVICE_INFO}" ]]; then
            echo "ERROR: Device with UDID ${UDID} not found."
            echo "Available devices:"
            echo "${DEVICES_JSON}" | grep -o '"udid": "[^"]*"' | sed 's/"udid": "//;s/"//'
            exit 1
        fi
    else
        # Auto-detect first iPhone
        UDID=$(echo "${DEVICES_JSON}" | grep -o '"udid": "[^"]*"' | head -1 | sed 's/"udid": "//;s/"//')
        if [[ -z "${UDID}" ]]; then
            echo "ERROR: Could not auto-detect device UDID."
            exit 1
        fi
    fi
else
    # Human-readable output
    echo "${DEVICES_JSON}"
    if [[ -z "${UDID}" ]]; then
        echo "ERROR: Could not parse device list. Specify --udid explicitly."
        exit 1
    fi
fi

echo "✓ Target device: ${UDID}"

# 4. Build Rust library if needed
if [[ ${SKIP_RUST} -eq 0 ]]; then
    echo "--> Building unified Rust runtime bridge..."
    if ! rustup target list --installed | grep -q '^aarch64-apple-ios$'; then
        rustup target add aarch64-apple-ios
    fi
    cargo build --release --target aarch64-apple-ios --package angnative-runtime-bridge

    RUST_LIB="${REPO_ROOT}/target/aarch64-apple-ios/release/libangnative_runtime_bridge.a"
    if [[ ! -f "${RUST_LIB}" ]]; then
        echo "ERROR: Rust static library not found: ${RUST_LIB}"
        exit 1
    fi

    HOST_LIB_DIR="${IOS_DIR}/Sources/AngNativeHost"
    mkdir -p "${HOST_LIB_DIR}"
    cp "${RUST_LIB}" "${HOST_LIB_DIR}/libangnative_runtime_bridge.a"
    rm -f "${HOST_LIB_DIR}/libangnative_host_ffi.a"
    mkdir -p "${HOST_LIB_DIR}/include"
    cp "${REPO_ROOT}/crates/angnative-host-ffi/include/angnative_host_ffi.h" \
       "${HOST_LIB_DIR}/include/angnative_host_ffi.h"
    echo "    ✓ Staged libangnative_runtime_bridge.a + C header"
else
    echo "--> Skipping Rust build (--skip-rust)"
fi

# 5. Verify staged library
HOST_LIB_DIR="${IOS_DIR}/Sources/AngNativeHost"
if [[ ! -f "${HOST_LIB_DIR}/libangnative_runtime_bridge.a" ]]; then
    echo "ERROR: No staged library at ${HOST_LIB_DIR}/libangnative_runtime_bridge.a"
    echo "Build it with: ./scripts/deploy-ios.sh (or on a Mac: ./scripts/build-ios-native.sh device)"
    exit 1
fi

export LIBRARY_PATH="${HOST_LIB_DIR}${LIBRARY_PATH:+:${LIBRARY_PATH}}"

# 6. Build and deploy with xtool
cd "${IOS_DIR}"

echo "--> Building and deploying to device ${UDID} (configuration: ${CONFIGURATION})..."
XTOOL_ARGS=(
    dev run
    --configuration "${CONFIGURATION}"
    --udid "${UDID}"
    --usb
)

if [[ ${VERBOSE} -eq 1 ]]; then
    XTOOL_ARGS+=(-v)
fi

# Run xtool dev run - this will build, sign, install, and launch
if ! xtool "${XTOOL_ARGS[@]}" 2>&1; then
    echo ""
    echo "ERROR: xtool deployment failed."
    echo ""
    echo "Common issues:"
    echo "  - Bundle ID not unique: Change 'com.angnative.app' in xtool.yml"
    echo "  - Device not registered in Apple Developer portal"
    echo "  - Provisioning profile missing for this device"
    echo "  - Developer Mode not enabled on device"
    echo ""
    echo "Run: xtool auth status  # Check authentication"
    echo "Run: xtool devices     # Check device connection"
    exit 1
fi

echo ""
echo "=============================================="
echo "  ✓ Physical iOS device deployment SUCCESS"
echo "=============================================="
echo ""
echo "Validation checklist (run manually on device):"
echo "  [ ] App launches without crash"
echo "  [ ] Badge shows 'ANGNATIVE • IOS SHELL'"
echo "  [ ] Title shows 'Hello World Demo'"
echo "  [ ] Tapping 'Click Me!' updates text to 'Hello World!'"
echo "  [ ] Tapping 'Reset' clears text"
echo "  [ ] Xcode/xtool logs show nodeCount > 0"
echo ""
echo "To check logs on device:"
echo "  xtool launch --udid ${UDID} --console-pty com.angnative.app"
echo ""
echo "To uninstall:"
echo "  xtool uninstall --udid ${UDID} com.angnative.app"
