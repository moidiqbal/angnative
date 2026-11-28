/**
 * AngNativeViewController.swift — UIViewController hosting AngNativeView on iOS.
 *
 * Provides a standard UIKit UIViewController entry point.
 */

import UIKit

public class AngNativeViewController: UIViewController {
    private var angNativeView: AngNativeView!

    public override func viewDidLoad() {
        super.viewDidLoad()
        title = "AngNative"
        view.backgroundColor = .systemBackground

        angNativeView = AngNativeView(frame: view.bounds)
        angNativeView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(angNativeView)
    }
}
