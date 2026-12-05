/**
 * Biometrics Plugin for iOS
 *
 * Provides biometric authentication using LocalAuthentication framework.
 */
import Foundation
import LocalAuthentication

public class BiometricsPlugin: BasePlugin, BiometricsCapability {
    public let id = "angnative.biometrics"
    public let version = "1.0.0"
    public let capabilities = ["biometrics"]

    private var context: LAContext?

    public override func initialize(config: [String: Any]) async throws {
        context = LAContext()
        context?.localizedCancelTitle = "Cancel"
    }

    public func invoke(capability: String, method: String, args: [String: Any]) async throws -> Any {
        switch method {
        case "authenticate": return try await authenticate(args)
        case "checkAvailability": return try await checkAvailability()
        case "hasEnrolledBiometrics": return try await hasEnrolledBiometrics()
        default:
            throw NSError(domain: "BiometricsPlugin", code: -1, userInfo: [NSLocalizedDescriptionKey: "Unknown method"])
        }
    }

    // MARK: - BiometricsCapability

    public func authenticate(args: [String: Any]) async throws -> [String: Any] {
        let promptMessage = (args["promptMessage"] as? String) ?? "Authenticate to continue"
        let cancelButtonText = (args["cancelButtonText"] as? String) ?? "Cancel"
        let fallbackLabel = (args["fallbackLabel"] as? String) ?? "Use Passcode"
        let allowDeviceCredential = (args["allowDeviceCredential"] as? Bool) ?? true

        let context = LAContext()
        context.localizedCancelTitle = cancelButtonText
        context.localizedFallbackTitle = fallbackLabel

        var error: NSError?
        guard context.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: &error) else {
            throw NSError(domain: "BiometricsPlugin", code: -1, userInfo: [NSLocalizedDescriptionKey: error?.localizedDescription ?? "Biometrics not available"])
        }

        return try await withCheckedThrowingContinuation { continuation in
            context.evaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, localizedReason: promptMessage) { success, error in
                if success {
                    continuation.resume(returning: ["success": true])
                } else {
                    let errorMessage = error?.localizedDescription ?? "Authentication failed"
                    continuation.resume(returning: ["success": false, "error": errorMessage])
                }
            }
        }
    }

    public func checkAvailability() async throws -> [String: Any] {
        let context = LAContext()
        var error: NSError?

        let canEvaluate = context.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: &error)
        let biometryType = context.biometryType

        let typeString: String
        switch biometryType {
        case .faceID: typeString = "face"
        case .touchID: typeString = "fingerprint"
        case .opticID: typeString = "iris"
        case .none: typeString = "none"
        @unknown default: typeString = "none"
        }

        let available = (error == nil)

        return [
            "available": available,
            "biometryType": typeString,
            "error": error?.localizedDescription ?? ""
        ]
    }

    public func hasEnrolledBiometrics() async throws -> [String: Bool] {
        let context = LAContext()
        var error: NSError?

        let canEvaluate = context.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: &error)
        let enrolled = (error == nil)

        return ["enrolled": enrolled]
    }
}