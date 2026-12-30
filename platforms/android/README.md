# AngNative Android Shell · v0.21.0

Android platform shell for AngNative. Renders native `android.view.View`
hierarchy via JNI bridge to the Rust host (`angnative-host-ffi` C ABI).

## Project Structure

```
platforms/android/
├── build.gradle.kts              # Root Gradle build
├── settings.gradle.kts           # Settings
├── gradle.properties             # Gradle properties
├── local.properties              # SDK/NDK paths (create locally)
├── gradle/wrapper/               # Gradle wrapper
├── app/                          # Android app module
│   ├── build.gradle.kts
│   ├── src/main/
│   │   ├── AndroidManifest.xml
│   │   ├── java/com/angnative/app/
│   │   │   ├── MainActivity.kt      # Entry point
│   │   │   ├── AngNativeView.kt     # Custom ViewGroup
│   │   │   ├── JniBridge.kt         # JNI → Rust FFI bridge
│   │   │   └── AngNativeApp.kt      # Bootstrap
│   │   ├── cpp/
│   │   │   ├── CMakeLists.txt       # CMake build
│   │   │   └── jni_bridge.cpp       # JNI C++ wrapper
│   │   └── res/
│   │       ├── values/
│   │       │   ├── strings.xml
│   │       │   ├── styles.xml
│   │       │   └── colors.xml
│   │       └── drawable/
│   └── proguard-rules.pro
```

## Element → Android View Mapping

| AngNative Element | Android View |
|-------------------|--------------|
| `na-view` | `ViewGroup` |
| `na-text` | `TextView` |
| `na-image` | `ImageView` |
| `na-scroll-view` | `ScrollView` / `NestedScrollView` |
| `na-list` | `RecyclerView` (recycled) |
| `na-text-input` | `EditText` |
| `na-pressable` | `View` + touch listener |
| `na-switch` | `Switch` |
| `na-activity-indicator` | `ProgressBar` |
| `na-slot` | `ViewGroup` container |

## Build

Use Android SDK 36, the NDK and the Rust Android targets. Set `sdk.dir`
in the local `platforms/android/local.properties` file. Build the workspace
packages and AOT assets using the [repository instructions](../../README.md).
From the repository root on Windows, run

```powershell
pwsh -File scripts/build-android-native.ps1
cd platforms/android
.\gradlew.bat :app:installDebug
```

On Unix, use `scripts/build-android-native.sh` and `./gradlew`.
The app supports API 24 and above and targets API 34.

## Component preview

From the repository root, run the following command, then use the two ADB
commands printed by the CLI to connect the debug shell.

```sh
node packages/cli/dist/cli.js dev --component tsconfig.aot.hmr.json packages/testing/fixtures/hmr/out/profile.component.js
```

Enter both names, tap Reset and check that only the required first name
clears. Widen the available content area beyond 600 dp to see the fields
move side by side.

## Device support

The Android 14 emulator exercised native text edits, responsive layouts,
photo capture, simulated biometric authentication, foreground location,
local notifications and synthetic push taps. Physical phone testing, video
capture and live Firebase delivery remain unverified for v0.21.0.

See the [device API guide](../../docs/ANDROID-COMPONENT-PREVIEW.md) for
permissions, instrumentation tests and Firebase configuration. Keep
`app/google-services.json` local.

## JNI bridge

CMake links the Android JNI wrapper with the Rust runtime bridge. The
Kotlin shell forwards native events to Angular and applies the resulting
view mutations and layout frames on the UI thread.
