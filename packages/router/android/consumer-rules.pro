# Proguard rules for AngNative Router Android
-keep class com.angnative.router.** { *; }
-keep class com.angnative.app.** { *; }

# Keep fragment classes
-keep class * extends androidx.fragment.app.Fragment {
    *;
}

# Keep JNI bridge methods
-keep class com.angnative.router.NativeNavigationJniBridge {
    public static boolean navigatePush(...);
    public static boolean navigatePop(...);
    public static boolean navigateReset(...);
}