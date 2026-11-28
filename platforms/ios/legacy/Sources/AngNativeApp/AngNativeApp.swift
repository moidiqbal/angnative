/**
 * AngNativeApp.swift — Application entry point for AngNative iOS.
 *
 * Launches the native SwiftUI window hierarchy hosting AngNativeContentView.
 */

import SwiftUI

@main
public struct AngNativeApp: App {
    public init() {}

    public var body: some Scene {
        WindowGroup {
            AngNativeContentView()
        }
    }
}
