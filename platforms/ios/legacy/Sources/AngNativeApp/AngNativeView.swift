/**
 * AngNativeView.swift — Pure UIKit native container for AngNative on iOS.
 *
 * Implements the exact layout and views from AngNativeView.kt using UIKit:
 *   - UIScrollView + UIStackView
 *   - Native UILabel, UIButton, custom card styling with CALayer cornerRadius & shadows
 *   - CoreAnimation bounce & scale animations
 *   - Dispatches batches to Rust host via AngNativeBridge
 */

import UIKit

public class AngNativeView: UIView {
    private let bridge = AngNativeBridge()
    private var clickCount: Int = 0

    private let scrollView = UIScrollView()
    private let contentStack = UIStackView()
    private let cardView = UIView()
    private let badgeLabel = UILabel()
    private let titleLabel = UILabel()
    private let subtitleLabel = UILabel()
    private let actionButton = UIButton(type: .system)
    private let resultCard = UIView()
    private let resultLabel = UILabel()
    private let infoLabel = UILabel()
    private let resetButton = UIButton(type: .system)
    private let footerLabel = UILabel()

    public override init(frame: CGRect) {
        super.init(frame: frame)
        setupViews()
        loadHelloWorldApp()
    }

    public required init?(coder: NSCoder) {
        super.init(coder: coder)
        setupViews()
        loadHelloWorldApp()
    }

    private func setupViews() {
        backgroundColor = UIColor(red: 0.97, green: 0.98, blue: 0.99, alpha: 1.0)

        // ScrollView
        scrollView.translatesAutoresizingMaskIntoConstraints = false
        scrollView.alwaysBounceVertical = true
        addSubview(scrollView)

        // Content Stack
        contentStack.axis = .vertical
        contentStack.spacing = 16
        contentStack.alignment = .fill
        contentStack.translatesAutoresizingMaskIntoConstraints = false
        scrollView.addSubview(contentStack)

        // Card Container
        cardView.backgroundColor = .white
        cardView.layer.cornerRadius = 18
        cardView.layer.borderWidth = 1
        cardView.layer.borderColor = UIColor(red: 0.89, green: 0.91, blue: 0.94, alpha: 1.0).cgColor
        cardView.layer.shadowColor = UIColor.black.cgColor
        cardView.layer.shadowOpacity = 0.05
        cardView.layer.shadowOffset = CGSize(width: 0, height: 4)
        cardView.layer.shadowRadius = 8
        cardView.translatesAutoresizingMaskIntoConstraints = false
        contentStack.addArrangedSubview(cardView)

        let cardStack = UIStackView()
        cardStack.axis = .vertical
        cardStack.spacing = 16
        cardStack.alignment = .fill
        cardStack.translatesAutoresizingMaskIntoConstraints = false
        cardView.addSubview(cardStack)

        // Badge Pill
        let badgeContainer = UIView()
        badgeContainer.backgroundColor = UIColor(red: 0.93, green: 0.95, blue: 1.0, alpha: 1.0)
        badgeContainer.layer.cornerRadius = 12
        badgeContainer.translatesAutoresizingMaskIntoConstraints = false

        badgeLabel.text = "🚀 ANGNATIVE • iOS 18 (UIKit)"
        badgeLabel.font = .systemFont(ofSize: 11, weight: .bold)
        badgeLabel.textColor = UIColor(red: 0.26, green: 0.22, blue: 0.79, alpha: 1.0)
        badgeLabel.translatesAutoresizingMaskIntoConstraints = false
        badgeContainer.addSubview(badgeLabel)

        NSLayoutConstraint.activate([
            badgeLabel.topAnchor.constraint(equalTo: badgeContainer.topAnchor, constant: 5),
            badgeLabel.bottomAnchor.constraint(equalTo: badgeContainer.bottomAnchor, constant: -5),
            badgeLabel.leadingAnchor.constraint(equalTo: badgeContainer.leadingAnchor, constant: 10),
            badgeLabel.trailingAnchor.constraint(equalTo: badgeContainer.trailingAnchor, constant: -10),
        ])

        let badgeWrapper = UIStackView(arrangedSubviews: [badgeContainer, UIView()])
        badgeWrapper.axis = .horizontal
        cardStack.addArrangedSubview(badgeWrapper)

        // Title
        titleLabel.text = "Hello World Demo"
        titleLabel.font = .systemFont(ofSize: 26, weight: .bold)
        titleLabel.textColor = UIColor(red: 0.06, green: 0.09, blue: 0.16, alpha: 1.0)
        cardStack.addArrangedSubview(titleLabel)

        // Subtitle
        subtitleLabel.text = "Tap the button below to dispatch native events and display Hello World via the AngNative Rust host."
        subtitleLabel.font = .systemFont(ofSize: 14)
        subtitleLabel.textColor = UIColor(red: 0.39, green: 0.45, blue: 0.55, alpha: 1.0)
        subtitleLabel.numberOfLines = 0
        cardStack.addArrangedSubview(subtitleLabel)

        // Primary Action Button
        actionButton.setTitle("Show Hello World", for: .normal)
        actionButton.setTitleColor(.white, for: .normal)
        actionButton.titleLabel?.font = .systemFont(ofSize: 16, weight: .bold)
        actionButton.backgroundColor = UIColor(red: 0.15, green: 0.39, blue: 0.92, alpha: 1.0)
        actionButton.layer.cornerRadius = 12
        actionButton.layer.shadowColor = UIColor(red: 0.15, green: 0.39, blue: 0.92, alpha: 0.35).cgColor
        actionButton.layer.shadowOpacity = 0.8
        actionButton.layer.shadowOffset = CGSize(width: 0, height: 4)
        actionButton.layer.shadowRadius = 8
        actionButton.heightAnchor.constraint(equalToConstant: 52).isActive = true
        actionButton.addTarget(self, action: #selector(handleActionTap), for: .touchUpInside)
        cardStack.addArrangedSubview(actionButton)

        // Result Card Box
        resultCard.backgroundColor = UIColor(red: 0.95, green: 0.96, blue: 0.98, alpha: 1.0)
        resultCard.layer.cornerRadius = 14
        resultCard.layer.borderWidth = 1
        resultCard.layer.borderColor = UIColor(red: 0.80, green: 0.84, blue: 0.88, alpha: 1.0).cgColor

        let resultStack = UIStackView()
        resultStack.axis = .vertical
        resultStack.spacing = 8
        resultStack.alignment = .center
        resultStack.translatesAutoresizingMaskIntoConstraints = false
        resultCard.addSubview(resultStack)

        resultLabel.text = "Tap button above to display"
        resultLabel.font = .systemFont(ofSize: 15)
        resultLabel.textColor = UIColor(red: 0.58, green: 0.64, blue: 0.72, alpha: 1.0)
        resultStack.addArrangedSubview(resultLabel)

        infoLabel.text = ""
        infoLabel.font = .systemFont(ofSize: 12, weight: .semibold)
        infoLabel.textColor = UIColor(red: 0.09, green: 0.64, blue: 0.29, alpha: 1.0)
        infoLabel.isHidden = true
        resultStack.addArrangedSubview(infoLabel)

        NSLayoutConstraint.activate([
            resultStack.topAnchor.constraint(equalTo: resultCard.topAnchor, constant: 18),
            resultStack.bottomAnchor.constraint(equalTo: resultCard.bottomAnchor, constant: -18),
            resultStack.leadingAnchor.constraint(equalTo: resultCard.leadingAnchor, constant: 16),
            resultStack.trailingAnchor.constraint(equalTo: resultCard.trailingAnchor, constant: -16),
        ])
        cardStack.addArrangedSubview(resultCard)

        // Reset Button
        resetButton.setTitle("Reset", for: .normal)
        resetButton.setTitleColor(UIColor(red: 0.39, green: 0.45, blue: 0.55, alpha: 1.0), for: .normal)
        resetButton.titleLabel?.font = .systemFont(ofSize: 14, weight: .semibold)
        resetButton.backgroundColor = UIColor(red: 0.95, green: 0.96, blue: 0.98, alpha: 1.0)
        resetButton.layer.cornerRadius = 10
        resetButton.layer.borderWidth = 1
        resetButton.layer.borderColor = UIColor(red: 0.89, green: 0.91, blue: 0.94, alpha: 1.0).cgColor
        resetButton.heightAnchor.constraint(equalToConstant: 42).isActive = true
        resetButton.addTarget(self, action: #selector(handleResetTap), for: .touchUpInside)
        cardStack.addArrangedSubview(resetButton)

        // Footer
        footerLabel.text = "AngNative Runtime v0.1.0 • Rust FFI • Taffy Layout"
        footerLabel.font = .systemFont(ofSize: 12)
        footerLabel.textColor = UIColor(red: 0.58, green: 0.64, blue: 0.72, alpha: 1.0)
        footerLabel.textAlignment = .center
        contentStack.addArrangedSubview(footerLabel)

        // Constraints
        NSLayoutConstraint.activate([
            scrollView.topAnchor.constraint(equalTo: safeAreaLayoutGuide.topAnchor),
            scrollView.bottomAnchor.constraint(equalTo: bottomAnchor),
            scrollView.leadingAnchor.constraint(equalTo: leadingAnchor),
            scrollView.trailingAnchor.constraint(equalTo: trailingAnchor),

            contentStack.topAnchor.constraint(equalTo: scrollView.topAnchor, constant: 16),
            contentStack.bottomAnchor.constraint(equalTo: scrollView.bottomAnchor, constant: -24),
            contentStack.leadingAnchor.constraint(equalTo: scrollView.leadingAnchor, constant: 16),
            contentStack.trailingAnchor.constraint(equalTo: scrollView.trailingAnchor, constant: -16),
            contentStack.widthAnchor.constraint(equalTo: scrollView.widthAnchor, constant: -32),

            cardStack.topAnchor.constraint(equalTo: cardView.topAnchor, constant: 20),
            cardStack.bottomAnchor.constraint(equalTo: cardView.bottomAnchor, constant: -20),
            cardStack.leadingAnchor.constraint(equalTo: cardView.leadingAnchor, constant: 20),
            cardStack.trailingAnchor.constraint(equalTo: cardView.trailingAnchor, constant: -20),
        ])
    }

    public func loadHelloWorldApp() {
        let initialBatch = buildBatch { b in
            b.createNode(id: 1, nodeType: "View")
            b.setStyle(id: 1, key: "flexDirection", value: "column")
            b.setStyle(id: 1, key: "padding", value: "24px")

            b.createNode(id: 2, nodeType: "Text")
            b.setText(id: 2, text: "ANGNATIVE • iOS 18 (UIKit)")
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
    }

    @objc private func handleActionTap() {
        clickCount += 1
        let generator = UIImpactFeedbackGenerator(style: .medium)
        generator.impactOccurred()

        let textValue = clickCount == 1 ? "Hello World!" : "Hello World! (x\(clickCount))"
        let updateBatch = buildBatch { b in
            b.setText(id: 6, text: textValue)
        }
        _ = bridge.processBatch(updateBatch)

        resultLabel.text = "🎉 Hello World! 🎉"
        resultLabel.font = .systemFont(ofSize: 24, weight: .bold)
        resultLabel.textColor = UIColor(red: 0.11, green: 0.31, blue: 0.85, alpha: 1.0)

        infoLabel.text = "✓ Event Synced with Rust Host • Click #\(clickCount)"
        infoLabel.isHidden = false

        resultCard.backgroundColor = UIColor(red: 0.94, green: 0.96, blue: 1.0, alpha: 1.0)
        resultCard.layer.borderColor = UIColor(red: 0.23, green: 0.51, blue: 0.96, alpha: 1.0).cgColor
        resultCard.layer.borderWidth = 2

        // Bounce animation
        resultLabel.transform = CGAffineTransform(scaleX: 0.8, y: 0.8)
        UIView.animate(
            withDuration: 0.4,
            delay: 0,
            usingSpringWithDamping: 0.5,
            initialSpringVelocity: 0.8,
            options: .curveEaseInOut,
            animations: {
                self.resultLabel.transform = .identity
            }
        )
    }

    @objc private func handleResetTap() {
        clickCount = 0
        let generator = UIImpactFeedbackGenerator(style: .light)
        generator.impactOccurred()

        let resetBatch = buildBatch { b in
            b.setText(id: 6, text: "")
        }
        _ = bridge.processBatch(resetBatch)

        resultLabel.text = "Tap button above to display"
        resultLabel.font = .systemFont(ofSize: 15)
        resultLabel.textColor = UIColor(red: 0.58, green: 0.64, blue: 0.72, alpha: 1.0)
        infoLabel.isHidden = true

        resultCard.backgroundColor = UIColor(red: 0.95, green: 0.96, blue: 0.98, alpha: 1.0)
        resultCard.layer.borderColor = UIColor(red: 0.80, green: 0.84, blue: 0.88, alpha: 1.0).cgColor
        resultCard.layer.borderWidth = 1
    }
}
