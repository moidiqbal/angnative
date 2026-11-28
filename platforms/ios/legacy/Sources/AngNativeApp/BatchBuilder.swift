/**
 * BatchBuilder.swift — Command batch serializer for AngNative iOS.
 *
 * Matches the command protocol defined in @angnative/contract and
 * Android's BatchBuilder.
 */

import Foundation

public final class BatchBuilder {
    private var commands: [String] = []

    public init() {}

    public func createNode(id: Int64, nodeType: String) {
        commands.append("""
        {"kind":"CreateNode","id":\(id),"nodeType":"\(nodeType)"}
        """)
    }

    public func setStyle(id: Int64, key: String, value: String) {
        commands.append("""
        {"kind":"SetStyle","id":\(id),"key":"\(key)","value":"\(value)"}
        """)
    }

    public func setText(id: Int64, text: String) {
        let escaped = text
            .replacingOccurrences(of: "\\", with: "\\\\")
            .replacingOccurrences(of: "\"", with: "\\\"")
            .replacingOccurrences(of: "\n", with: "\\n")
            .replacingOccurrences(of: "\r", with: "\\r")
            .replacingOccurrences(of: "\t", with: "\\t")
        commands.append("""
        {"kind":"SetTextContent","id":\(id),"text":"\(escaped)"}
        """)
    }

    public func insertChild(parentId: Int64, childId: Int64, index: Int) {
        commands.append("""
        {"kind":"InsertChild","parentId":\(parentId),"childId":\(childId),"index":\(index)}
        """)
    }

    public func build() -> String {
        let timestamp = Int64(Date().timeIntervalSince1970 * 1000)
        let joinedCommands = commands.joined(separator: ",")
        return """
        {"protocolVersion":1,"frameId":0,"timestampMs":\(timestamp),"commands":[\(joinedCommands)]}
        """
    }
}

public func buildBatch(_ configure: (BatchBuilder) -> Void) -> String {
    let builder = BatchBuilder()
    configure(builder)
    return builder.build()
}
