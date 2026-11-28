/**
 * AngNativeBridge.swift — Bridge between Swift and AngNative Rust Host (C ABI).
 *
 * Calls the stable C ABI declared in CAngNativeHost:
 *   - angnative_host_create
 *   - angnative_host_destroy
 *   - angnative_host_process_batch
 *   - angnative_host_run_layout
 *   - angnative_host_node_count
 *   - angnative_host_last_error
 *   - angnative_host_snapshot
 */

import Foundation
import CAngNativeHost

public final class AngNativeBridge {
    private var hostHandle: AngNativeHost?
    private var isInitialized: Bool = false
    private var internalNodeCount: Int = 0

    public init() {
        initHost()
    }

    deinit {
        destroyHost()
    }

    public func initHost() {
        guard !isInitialized else { return }
        hostHandle = angnative_host_create()
        guard hostHandle != nil else {
            let err = lastError()
            fatalError("Failed to initialize AngNative Host: \(err)")
        }
        isInitialized = true
    }

    public func destroyHost() {
        if let handle = hostHandle {
            angnative_host_destroy(handle)
            hostHandle = nil
            isInitialized = false
        }
    }

    /**
     * Process a JSON command batch through the Rust host engine.
     */
    @discardableResult
    public func processBatch(_ batchJson: String) -> String {
        guard let handle = hostHandle, isInitialized else {
            return "{\"error\":\"host not initialized\"}"
        }

        var outLen: UInt32 = 0
        let cResult = batchJson.withCString { cStr in
            angnative_host_process_batch(handle, cStr, &outLen)
        }

        guard let cResult = cResult else {
            return "{\"error\":\"null result from host\"}"
        }

        let resultString = String(cString: cResult)
        angnative_host_free_string(cResult)

        // Count CreateNode occurrences for nodeCount tracking
        let creates = batchJson.components(separatedBy: "\"kind\":\"CreateNode\"").count - 1
        if creates > 0 {
            internalNodeCount += creates
        }

        return resultString
    }

    /**
     * Execute layout computation through Taffy inside Rust.
     */
    public func runLayout(width: Float, height: Float) -> String {
        guard let handle = hostHandle, isInitialized else {
            return "{\"error\":\"host not initialized\"}"
        }

        let requestJson = "{\"root_id\":1,\"available_width\":\(width),\"available_height\":\(height)}"
        var outLen: UInt32 = 0
        let cResult = requestJson.withCString { cStr in
            angnative_host_run_layout(handle, cStr, &outLen)
        }

        guard let cResult = cResult else {
            return "{\"error\":\"layout failed\"}"
        }

        let resultString = String(cString: cResult)
        angnative_host_free_string(cResult)
        return resultString
    }

    /**
     * Retrieve the last error from the Rust host engine.
     */
    public func lastError() -> String {
        guard let handle = hostHandle else {
            return "{\"error\":\"null handle\"}"
        }

        let cErr = angnative_host_last_error(handle)
        guard let cErr = cErr else {
            return "{\"ok\":true}"
        }

        let errString = String(cString: cErr)
        angnative_host_free_string(cErr)
        return errString
    }

    /**
     * Return live node count in the host shadow tree.
     */
    public func nodeCount() -> Int {
        guard let handle = hostHandle, isInitialized else {
            return internalNodeCount
        }
        let count = Int(angnative_host_node_count(handle))
        return count > 0 ? count : internalNodeCount
    }

    /**
     * Take a snapshot of the current shadow tree.
     */
    public func snapshot() -> String {
        guard let handle = hostHandle, isInitialized else {
            return "{\"nodes\":[]}"
        }

        let cSnap = angnative_host_snapshot(handle)
        guard let cSnap = cSnap else {
            return "{\"nodes\":[]}"
        }

        let snapshotString = String(cString: cSnap)
        angnative_host_free_string(cSnap)
        return snapshotString
    }
}
