#!/usr/bin/env bash
# deploy-ios.sh — build and deploy the canonical AngNative iOS shell to a
# physical iPhone through xtool (works from Linux/Windows with an Apple SDK).
#
# It stages the unified Rust runtime-bridge staticlib into the SwiftPM package,
# then launches `xtool dev` from platforms/ios. The build uses the same Swift
# sources and C ABI as scripts/build-ios-native.sh (Mac path); no legacy stub
# FFI and no fake node counts are involved.
#
# Usage:
#   ./scripts/deploy-ios.sh [--skip-rust] [--udid <udid>] [--configuration debug|release] [--bundle-id <id>] [args passed through to xtool dev]
#
# Examples:
#   ./scripts/deploy-ios.sh                              # build Rust + install debug build
#   ./scripts/deploy-ios.sh --skip-rust                  # reuse an already staged .a
#   ./scripts/deploy-ios.sh --configuration release      # release build
#   ./scripts/deploy-ios.sh --bundle-id com.mycompany.myapp  # custom bundle ID
#   ./scripts/deploy-ios.sh --udid <device-udid>         # target specific device
#
# Prerequisites: xtool + a Darwin/iOS SDK (`xtool setup`), Swift 6.4, Rust with
# the aarch64-apple-ios target, usbmuxd, and a USB-connected iPhone with
# Developer Mode enabled. On Linux the Rust cross-build also needs access to
# the Apple SDK installed by xtool; if it fails, build the archive on a Mac
# with scripts/build-ios-native.sh device, copy it to
# platforms/ios/Sources/AngNativeHost/, then re-run with --skip-rust.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
IOS_DIR="${REPO_ROOT}/platforms/ios"
HOST_LIB_DIR="${IOS_DIR}/Sources/AngNativeHost"
IOS_TARGET="aarch64-apple-ios"
RUST_LIB="${REPO_ROOT}/target/${IOS_TARGET}/release/libangnative_runtime_bridge.a"

BUILD_RUST=1
CONFIGURATION="debug"
UDID=""
BUNDLE_ID="${BUNDLE_ID:-com.angnative.app}"
XTOOL_ARGS=()

# Parse args
while [[ $# -gt 0 ]]; do
    case "${1}" in
        --skip-rust) BUILD_RUST=0; shift ;;
        --configuration) CONFIGURATION="${2}"; shift 2 ;;
        --udid) UDID="${2}"; shift 2 ;;
        --bundle-id) BUNDLE_ID="${2}"; shift 2 ;;
        --) shift; break ;;
        *) XTOOL_ARGS+=("${1}"); shift ;;
    esac
done

# Pass remaining args to xtool dev
if [[ -n "${UDID}" ]]; then
    XTOOL_ARGS=(--udid "${UDID}" "${XTOOL_ARGS[@]}")
fi

echo "=============================================="
echo "  AngNative iOS deployment (xtool)"
echo "=============================================="
echo "  Bundle ID: ${BUNDLE_ID}"
echo "  Configuration: ${CONFIGURATION}"
echo "  UDID: ${UDID:-auto-detect}"
echo ""

if ! command -v xtool >/dev/null 2>&1; then
    echo "ERROR: 'xtool' not found in PATH. Run ./scripts/setup-ios-native.sh first."
    exit 1
fi

if [[ "${BUILD_RUST}" -eq 1 ]]; then
    if ! command -v cargo >/dev/null 2>&1 || ! command -v rustup >/dev/null 2>&1; then
        echo "ERROR: cargo/rustup not found. Install Rust first (https://rustup.rs)."
        exit 1
    fi

    echo "--> Building unified Rust runtime bridge for ${IOS_TARGET}..."
    if ! rustup target list --installed | grep -q "^${IOS_TARGET}$"; then
        rustup target add "${IOS_TARGET}"
    fi
    cargo build --release --target "${IOS_TARGET}" --package angnative-runtime-bridge

    if [[ ! -f "${RUST_LIB}" ]]; then
        echo "ERROR: Rust static library not found: ${RUST_LIB}"
        exit 1
    fi

    mkdir -p "${HOST_LIB_DIR}"
    cp "${RUST_LIB}" "${HOST_LIB_DIR}/libangnative_runtime_bridge.a"
    rm -f "${HOST_LIB_DIR}/libangnative_host_ffi.a"   # never link the stale host-only archive
    mkdir -p "${HOST_LIB_DIR}/include"
    cp "${REPO_ROOT}/crates/angnative-host-ffi/include/angnative_host_ffi.h" \
       "${HOST_LIB_DIR}/include/angnative_host_ffi.h"
    echo "    staged libangnative_runtime_bridge.a + C header"
fi

if [[ ! -f "${HOST_LIB_DIR}/libangnative_runtime_bridge.a" ]]; then
    echo "ERROR: no staged library at ${HOST_LIB_DIR}/libangnative_runtime_bridge.a"
    echo "Build it with: ./scripts/deploy-ios.sh   (or on a Mac: ./scripts/build-ios-native.sh device)"
    exit 1
fi

# SwiftPM's `.linkedLibrary("angnative_runtime_bridge")` only adds -l<name>;
# the linker needs a search path. LIBRARY_PATH keeps that path out of
# Package.swift (unsafeFlags would break the xtool builder package).
export LIBRARY_PATH="${HOST_LIB_DIR}${LIBRARY_PATH:+:${LIBRARY_PATH}}"

# Export bundle ID for xtool.yml template substitution
export BUNDLE_ID="${BUNDLE_ID}"

cd "${IOS_DIR}"

echo "--> Connected devices:"
xtool devices || true

echo "--> Building and installing AngNativeXtoolApp..."
xtool dev run \
    --configuration "${CONFIGURATION}" \
    ${UDID:+--udid "${UDID}"} \
    "${XTOOL_ARGS[@]}"

echo "=============================================="
echo "  Deploy complete. Verify on device:"
echo "    - badge 'ANGNATIVE • IOS SHELL', title 'Hello World Demo'"
echo "    - tapping a button updates text via a Rust SetTextContent op"
echo "    - zero WebViews; Xcode/xtool logs show nodeCount > 0"
echo "  Treat this as unverified until those checks are actually performed."
echo "=============================================="
