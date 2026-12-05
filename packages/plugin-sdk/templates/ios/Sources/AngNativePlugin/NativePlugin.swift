/**
 * Native Plugin Protocol for iOS
 *
 * All native plugins must conform to this protocol.
 */
import Foundation
import Combine

public protocol NativePlugin: AnyObject {
    var id: String { get }
    var version: String { get }
    var capabilities: [String] { get }

    func initialize(config: [String: Any]) async throws
    func invoke(capability: String, method: String, args: [String: Any]) async throws -> Any
    func dispose() async
}

/**
 * Base Plugin Class with common functionality
 */
open class BasePlugin: NativePlugin {
    public let id: String
    public let version: String
    public let capabilities: [String]

    public init(id: String, version: String, capabilities: [String]) {
        self.id = id
        self.version = version
        self.capabilities = capabilities
    }

    open func initialize(config: [String: Any]) async throws {}

    open func invoke(capability: String, method: String, args: [String: Any]) async throws -> Any {
        throw NSError(domain: "NativePlugin", code: -1, userInfo: [NSLocalizedDescriptionKey: "Method not implemented"])
    }

    open func dispose() async {}

    public func successResult(_ data: Any? = nil) -> [String: Any] {
        var result = ["success": true]
        if let data = data {
            result["data"] = data
        }
        return result
    }

    public func errorResult(_ message: String) -> [String: Any] {
        return ["success": false, "error": message]
    }
}

/**
 * Capability-specific protocols
 */
public protocol CameraCapability: NativePlugin {
    func takePhoto(args: [String: Any]) async throws -> [String: Any]
    func startVideoRecording(args: [String: Any]) async throws -> [String: Any]
    func stopVideoRecording() async throws -> [String: Any]
    func checkPermissions() async throws -> [String: Bool]
    func requestPermissions() async throws -> [String: Bool]
}

public protocol BiometricsCapability: NativePlugin {
    func authenticate(args: [String: Any]) async throws -> [String: Any]
    func checkAvailability() async throws -> [String: Any]
    func hasEnrolledBiometrics() async throws -> [String: Bool]
}

public protocol GeolocationCapability: NativePlugin {
    func getCurrentPosition(args: [String: Any]) async throws -> [String: Any]
    func watchPosition(args: [String: Any]) async throws -> [String: Int]
    func clearWatch(args: [String: Any]) async throws -> [String: Any]
    func checkPermissions() async throws -> [String: Bool]
    func requestPermissions(args: [String: Any]) async throws -> [String: Bool]
}

public protocol PushCapability: NativePlugin {
    func register(args: [String: Any]) async throws -> [String: String]
    func unregister() async throws
    func subscribeToTopic(args: [String: Any]) async throws
    func unsubscribeFromTopic(args: [String: Any]) async throws
    func checkPermissions() async throws -> [String: Bool]
    func requestPermissions() async throws -> [String: Bool]
    func getToken() async throws -> [String: String]
}