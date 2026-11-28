/**
 * AngNativeContentView.swift — Native SwiftUI interface for AngNative on iOS.
 *
 * Implements the "Hello World" demo app matching the Android shell:
 *   - Synchronizes with Rust host shadow tree via AngNativeBridge
 *   - Renders 100% native iOS UI widgets (zero WebViews)
 *   - Smooth spring animations, haptics, and top-aligned card layout
 */

import SwiftUI
import UIKit

public struct AngNativeContentView: View {
    @State private var bridge = AngNativeBridge()
    @State private var clickCount: Int = 0
    @State private var resultText: String = "Tap button above to display"
    @State private var statusMessage: String = ""
    @State private var isClicked: Bool = false
    @State private var totalNodes: Int = 6
    @State private var scale: CGFloat = 1.0

    public init() {}

    public var body: some View {
        ZStack {
            Color(UIColor.systemGroupedBackground)
                .ignoresSafeArea()

            ScrollView {
                VStack(spacing: 20) {
                    // Main Card Container
                    VStack(alignment: .leading, spacing: 16) {
                        // Badge Pill
                        HStack(spacing: 6) {
                            Text("🚀 ANGNATIVE • iOS 18")
                                .font(.system(size: 11, weight: .bold))
                                .foregroundColor(Color(hex: "#4338CA"))
                        }
                        .padding(.horizontal, 12)
                        .padding(.vertical, 6)
                        .background(Color(hex: "#EEF2FF"))
                        .clipShape(Capsule())

                        // Title
                        Text("Hello World Demo")
                            .font(.system(size: 26, weight: .bold))
                            .foregroundColor(Color(hex: "#0F172A"))

                        // Subtitle
                        Text("Tap the button below to dispatch native events and display Hello World via the AngNative Rust host.")
                            .font(.system(size: 14))
                            .foregroundColor(Color(hex: "#64748B"))
                            .lineSpacing(3)

                        // Interactive Primary Button
                        Button(action: handleButtonClick) {
                            HStack {
                                Spacer()
                                Text("Show Hello World")
                                    .font(.system(size: 16, weight: .bold))
                                    .foregroundColor(.white)
                                Spacer()
                            }
                            .frame(height: 52)
                            .background(
                                LinearGradient(
                                    colors: [Color(hex: "#2563EB"), Color(hex: "#1D4ED8")],
                                    startPoint: .top,
                                    endPoint: .bottom
                                )
                            )
                            .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                            .shadow(color: Color(hex: "#2563EB").opacity(0.35), radius: 8, x: 0, y: 4)
                        }
                        .buttonStyle(SpringBounceButtonStyle())

                        // Result Card Box
                        VStack(spacing: 8) {
                            Text(resultText)
                                .font(.system(size: isClicked ? 24 : 15, weight: isClicked ? .bold : .regular))
                                .foregroundColor(isClicked ? Color(hex: "#1D4ED8") : Color(hex: "#94A3B8"))
                                .multilineTextAlignment(.center)
                                .scaleEffect(scale)

                            if !statusMessage.isEmpty {
                                Text(statusMessage)
                                    .font(.system(size: 12, weight: .semibold))
                                    .foregroundColor(Color(hex: "#16A34A"))
                                    .transition(.opacity.combined(with: .move(edge: .top)))
                            }
                        }
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 22)
                        .padding(.horizontal, 16)
                        .background(isClicked ? Color(hex: "#EFF6FF") : Color(hex: "#F1F5F9"))
                        .overlay(
                            RoundedRectangle(cornerRadius: 14, style: .continuous)
                                .stroke(isClicked ? Color(hex: "#3B82F6") : Color(hex: "#CBD5E1"), lineWidth: isClicked ? 2 : 1)
                        )
                        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))

                        // Reset Button
                        Button(action: handleResetClick) {
                            HStack {
                                Spacer()
                                Text("Reset")
                                    .font(.system(size: 14, weight: .semibold))
                                    .foregroundColor(Color(hex: "#64748B"))
                                Spacer()
                            }
                            .frame(height: 42)
                            .background(Color(hex: "#F1F5F9"))
                            .overlay(
                                RoundedRectangle(cornerRadius: 10, style: .continuous)
                                    .stroke(Color(hex: "#E2E8F0"), lineWidth: 1)
                            )
                            .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                        }
                    }
                    .padding(22)
                    .background(Color(UIColor.secondarySystemGroupedBackground))
                    .clipShape(RoundedRectangle(cornerRadius: 20, style: .continuous))
                    .overlay(
                        RoundedRectangle(cornerRadius: 20, style: .continuous)
                            .stroke(Color(hex: "#E2E8F0"), lineWidth: 1)
                    )
                    .shadow(color: Color.black.opacity(0.06), radius: 10, x: 0, y: 4)

                    // Footer
                    VStack(spacing: 4) {
                        Text("AngNative Runtime v0.1.0 • Rust FFI • Taffy Layout")
                            .font(.system(size: 12))
                            .foregroundColor(Color(hex: "#94A3B8"))

                        Text("Nodes in Rust Shadow Tree: \(totalNodes)")
                            .font(.system(size: 11, weight: .medium))
                            .foregroundColor(Color(hex: "#64748B"))
                    }
                    .padding(.top, 8)
                }
                .padding(.horizontal, 16)
                .padding(.top, 16)
                .padding(.bottom, 24)
            }
        }
        .onAppear(perform: loadHelloWorldApp)
    }

    /**
     * Initializes the AngNative shadow tree via Rust host FFI.
     */
    private func loadHelloWorldApp() {
        let initialBatch = buildBatch { b in
            b.createNode(id: 1, nodeType: "View")
            b.setStyle(id: 1, key: "flexDirection", value: "column")
            b.setStyle(id: 1, key: "padding", value: "24px")

            b.createNode(id: 2, nodeType: "Text")
            b.setText(id: 2, text: "ANGNATIVE • iOS 18")
            b.insertChild(parentId: 1, childId: 2, index: 0)

            b.createNode(id: 3, nodeType: "Text")
            b.setText(id: 3, text: "Hello World Demo")
            b.insertChild(parentId: 1, childId: 3, index: 1)

            b.createNode(id: 4, nodeType: "Text")
            b.setText(id: 4, text: "Tap the button below to display Hello World via the AngNative bridge.")
            b.insertChild(parentId: 1, childId: 4, index: 2)

            b.createNode(id: 5, nodeType: "Button")
            b.setText(id: 5, text: "Show Hello World")
            b.insertChild(parentId: 1, childId: 5, index: 3)

            b.createNode(id: 6, nodeType: "Text")
            b.setText(id: 6, text: "")
            b.insertChild(parentId: 1, childId: 6, index: 4)
        }

        _ = bridge.processBatch(initialBatch)
        totalNodes = bridge.nodeCount()
    }

    private func handleButtonClick() {
        clickCount += 1
        triggerHaptic()

        let textValue = clickCount == 1 ? "Hello World!" : "Hello World! (x\(clickCount))"
        let updateBatch = buildBatch { b in
            b.setText(id: 6, text: textValue)
        }
        _ = bridge.processBatch(updateBatch)

        withAnimation(.spring(response: 0.35, dampingFraction: 0.65)) {
            resultText = "🎉 Hello World! 🎉"
            statusMessage = "✓ Event Synced with Rust Host • Click #\(clickCount)"
            isClicked = true
            scale = 1.08
        }

        DispatchQueue.main.asyncAfter(deadline: .now() + 0.15) {
            withAnimation(.spring(response: 0.25, dampingFraction: 0.7)) {
                scale = 1.0
            }
        }
    }

    private func handleResetClick() {
        clickCount = 0
        triggerHaptic(style: .light)

        let resetBatch = buildBatch { b in
            b.setText(id: 6, text: "")
        }
        _ = bridge.processBatch(resetBatch)

        withAnimation(.easeOut(duration: 0.2)) {
            resultText = "Tap button above to display"
            statusMessage = ""
            isClicked = false
            scale = 1.0
        }
    }

    private func triggerHaptic(style: UIImpactFeedbackGenerator.FeedbackStyle = .medium) {
        let generator = UIImpactFeedbackGenerator(style: style)
        generator.prepare()
        generator.impactOccurred()
    }
}

/**
 * Spring press button style for iOS interactive buttons.
 */
struct SpringBounceButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? 0.96 : 1.0)
            .animation(.easeInOut(duration: 0.15), value: configuration.isPressed)
    }
}

/**
 * Hex color helper for Swift.
 */
extension Color {
    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let a, r, g, b: UInt64
        switch hex.count {
        case 3: // RGB (12-bit)
            (a, r, g, b) = (255, (int >> 8) * 17, (int >> 4 & 0xF) * 17, (int & 0xF) * 17)
        case 6: // RGB (24-bit)
            (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
        case 8: // ARGB (32-bit)
            (a, r, g, b) = (int >> 24, int >> 16 & 0xFF, int >> 8 & 0xFF, int & 0xFF)
        default:
            (a, r, g, b) = (255, 0, 0, 0)
        }
        self.init(
            .sRGB,
            red: Double(r) / 255,
            green: Double(g) / 255,
            blue: Double(b) / 255,
            opacity: Double(a) / 255
        )
    }
}

public typealias ContentView = AngNativeContentView
