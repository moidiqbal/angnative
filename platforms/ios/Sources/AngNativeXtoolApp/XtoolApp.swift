//
// XtoolApp.swift — iOS app entry point used by `xtool dev` (Linux/Windows/any host).
//
// `AngNativeDemo/main.swift` owns the @main entry point for SwiftPM/macOS
// builds. xtool instead packages a *library* product into an .app, so it needs
// its own @main in a separate target. Keeping the two entry points in separate
// SwiftPM targets avoids duplicate `main` symbols.
//
// The view controller comes from the canonical AngNativeApp target: real
// UIKit widgets created by the Rust view factory, driven by the unified
// runtime-bridge staticlib. No WebView, no stub FFI.
//

#if os(iOS)
import SwiftUI
import UIKit
import AngNativeApp

@main
struct AngNativeXtoolApp: App {
    var body: some Scene {
        WindowGroup {
            DemoViewControllerBridge()
        }
    }
}

struct DemoViewControllerBridge: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> UIViewController {
        do {
            return try DemoViewController()
        } catch {
            // Surface the failure loudly instead of showing a blank screen.
            let label = UILabel(frame: .zero)
            label.text = "AngNative host init failed: \(error.localizedDescription)"
            label.textColor = .systemRed
            label.numberOfLines = 0
            let fallback = UIViewController()
            fallback.view.backgroundColor = .systemBackground
            fallback.view.addSubview(label)
            label.translatesAutoresizingMaskIntoConstraints = false
            NSLayoutConstraint.activate([
                label.centerXAnchor.constraint(equalTo: fallback.view.centerXAnchor),
                label.centerYAnchor.constraint(equalTo: fallback.view.centerYAnchor),
                label.leadingAnchor.constraint(greaterThanOrEqualTo: fallback.view.leadingAnchor, constant: 24),
                label.trailingAnchor.constraint(lessThanOrEqualTo: fallback.view.trailingAnchor, constant: -24),
            ])
            return fallback
        }
    }

    func updateUIViewController(_ uiViewController: UIViewController, context: Context) {}
}
#endif
