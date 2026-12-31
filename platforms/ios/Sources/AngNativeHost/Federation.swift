import Foundation

extension NativeRuntimeBridge {
    /// Load only the fixed resource shipped in the application's signed bundle.
    /// Call on the same thread that owns the initialized runtime bridge.
    @discardableResult
    public func loadPackagedFederation() throws -> Int32 {
        guard let asset = Bundle.main.url(forResource: "federation", withExtension: "js") else {
            throw CocoaError(.fileNoSuchFile)
        }
        return try loadScript(String(contentsOf: asset, encoding: .utf8))
    }
}
