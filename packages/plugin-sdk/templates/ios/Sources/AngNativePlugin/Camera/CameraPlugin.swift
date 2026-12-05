/**
 * Camera Plugin for iOS
 *
 * Provides camera functionality using AVFoundation and Photos frameworks.
 */
import Foundation
import AVFoundation
import Photos
import UIKit

public class CameraPlugin: BasePlugin, CameraCapability {
    public let id = "angnative.camera"
    public let version = "1.0.0"
    public let capabilities = ["camera"]

    private var captureSession: AVCaptureSession?
    private var photoOutput: AVCapturePhotoOutput?
    private var movieOutput: AVCaptureMovieFileOutput?
    private var currentRecordingURL: URL?
    private var pendingPhotoResult: CheckedContinuation<[String: Any], Error>?
    private var pendingVideoResult: CheckedContinuation<[String: Any], Error>?

    public override func initialize(config: [String: Any]) async throws {
        try await setupCamera()
    }

    private func setupCamera() async throws {
        let session = AVCaptureSession()
        session.beginConfiguration()

        // Add video input
        guard let videoDevice = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back),
              let videoInput = try? AVCaptureDeviceInput(device: videoDevice),
              session.canAddInput(videoInput) else {
            throw NSError(domain: "CameraPlugin", code: -1, userInfo: [NSLocalizedDescriptionKey: "Failed to create video input"])
        }
        session.addInput(videoInput)

        // Add photo output
        let photoOutput = AVCapturePhotoOutput()
        if session.canAddOutput(photoOutput) {
            session.addOutput(photoOutput)
            self.photoOutput = photoOutput
        }

        // Add movie output
        let movieOutput = AVCaptureMovieFileOutput()
        if session.canAddOutput(movieOutput) {
            session.addOutput(movieOutput)
            self.movieOutput = movieOutput
        }

        session.commitConfiguration()
        self.captureSession = session

        // Start session on background queue
        DispatchQueue.global(qos: .userInitiated).async {
            session.startRunning()
        }
    }

    public func invoke(capability: String, method: String, args: [String: Any]) async throws -> Any {
        switch method {
        case "takePhoto": return try await takePhoto(args)
        case "startVideoRecording": return try await startVideoRecording(args)
        case "stopVideoRecording": return try await stopVideoRecording()
        case "checkPermissions": return try await checkPermissions()
        case "requestPermissions": return try await requestPermissions()
        default:
            throw NSError(domain: "CameraPlugin", code: -1, userInfo: [NSLocalizedDescriptionKey: "Unknown method"])
        }
    }

    // MARK: - CameraCapability

    public func takePhoto(args: [String: Any]) async throws -> [String: Any] {
        let quality = (args["quality"] as? Int) ?? 90
        let allowEditing = (args["allowEditing"] as? Bool) ?? false
        let sourceType = (args["sourceType"] as? String) ?? "camera"
        let mediaType = (args["mediaType"] as? String) ?? "photo"
        let cameraDirection = (args["cameraDirection"] as? String) ?? "back"

        guard sourceType == "camera" else {
            throw NSError(domain: "CameraPlugin", code: -1, userInfo: [NSLocalizedDescriptionKey: "Only camera source type supported"])
        }

        // Check camera permission
        let cameraStatus = AVCaptureDevice.authorizationStatus(for: .video)
        guard cameraStatus == .authorized else {
            throw NSError(domain: "CameraPlugin", code: -1, userInfo: [NSLocalizedDescriptionKey: "Camera permission not granted"])
        }

        guard let photoOutput = photoOutput else {
            throw NSError(domain: "CameraPlugin", code: -1, userInfo: [NSLocalizedDescriptionKey: "Photo output not initialized"])
        }

        return try await withCheckedThrowingContinuation { continuation in
            self.pendingPhotoResult = continuation

            let settings = AVCapturePhotoSettings()
            settings.flashMode = .auto
            photoOutput.capturePhoto(with: settings, delegate: PhotoCaptureDelegate(continuation: continuation, quality: quality))
        }
    }

    public func startVideoRecording(args: [String: Any]) async throws -> [String: Any] {
        let quality = (args["quality"] as? Int) ?? 90
        let maxDuration = (args["maxDuration"] as? TimeInterval) ?? 60
        let cameraDirection = (args["cameraDirection"] as? String) ?? "back"

        guard let movieOutput = movieOutput else {
            throw NSError(domain: "CameraPlugin", code: -1, userInfo: [NSLocalizedDescriptionKey: "Movie output not initialized"])
        }

        guard !movieOutput.isRecording else {
            throw NSError(domain: "CameraPlugin", code: -1, userInfo: [NSLocalizedDescriptionKey: "Already recording"])
        }

        let outputURL = createVideoFileURL()
        currentRecordingURL = outputURL

        return try await withCheckedThrowingContinuation { continuation in
            self.pendingVideoResult = continuation

            movieOutput.startRecording(to: outputURL, recordingDelegate: VideoRecordingDelegate(continuation: continuation))
        }
    }

    public func stopVideoRecording() async throws -> [String: Any] {
        guard let movieOutput = movieOutput, movieOutput.isRecording else {
            throw NSError(domain: "CameraPlugin", code: -1, userInfo: [NSLocalizedDescriptionKey: "Not recording"])
        }

        return try await withCheckedThrowingContinuation { continuation in
            self.pendingVideoResult = continuation
            movieOutput.stopRecording()
        }
    }

    public func checkPermissions() async throws -> [String: Bool] {
        let cameraStatus = AVCaptureDevice.authorizationStatus(for: .video)
        let photoStatus = PHPhotoLibrary.authorizationStatus(for: .readWrite)

        let camera = cameraStatus == .authorized
        let storage = photoStatus == .authorized || photoStatus == .limited

        return ["camera": camera, "storage": storage]
    }

    public func requestPermissions() async throws -> [String: Bool] {
        var cameraGranted = false
        var storageGranted = false

        if AVCaptureDevice.authorizationStatus(for: .video) == .notDetermined {
            cameraGranted = await AVCaptureDevice.requestAccess(for: .video)
        } else {
            cameraGranted = AVCaptureDevice.authorizationStatus(for: .video) == .authorized
        }

        if PHPhotoLibrary.authorizationStatus(for: .readWrite) == .notDetermined {
            storageGranted = await PHPhotoLibrary.requestAuthorization(for: .readWrite) == .authorized
        } else {
            storageGranted = PHPhotoLibrary.authorizationStatus(for: .readWrite) == .authorized || 
                            PHPhotoLibrary.authorizationStatus(for: .readWrite) == .limited
        }

        return ["camera": cameraGranted, "storage": storageGranted]
    }

    // MARK: - Private Methods

    private func createImageFileURL() -> URL {
        let formatter = DateFormatter()
        formatter.dateFormat = "yyyyMMdd_HHmmss"
        let timestamp = formatter.string(from: Date())
        let filename = "IMG_\(timestamp).jpg"
        return FileManager.default.temporaryDirectory.appendingPathComponent(filename)
    }

    private func createVideoFileURL() -> URL {
        let formatter = DateFormatter()
        formatter.dateFormat = "yyyyMMdd_HHmmss"
        let timestamp = formatter.string(from: Date())
        let filename = "VID_\(timestamp).mp4"
        return FileManager.default.temporaryDirectory.appendingPathComponent(filename)
    }
}

// MARK: - Photo Capture Delegate

private class PhotoCaptureDelegate: NSObject, AVCapturePhotoCaptureDelegate {
    let continuation: CheckedContinuation<[String: Any], Error>
    let quality: Int

    init(continuation: CheckedContinuation<[String: Any], Error>, quality: Int) {
        self.continuation = continuation
        self.quality = quality
    }

    func photoOutput(_ output: AVCapturePhotoOutput, didFinishProcessingPhoto photo: AVCapturePhoto, error: Error?) {
        if let error = error {
            continuation.resume(throwing: error)
            return
        }

        guard let imageData = photo.fileDataRepresentation(),
              let image = UIImage(data: imageData) else {
            continuation.resume(throwing: NSError(domain: "CameraPlugin", code: -1, userInfo: [NSLocalizedDescriptionKey: "Failed to process photo"]))
            return
        }

        // Convert to base64
        let compressedData = image.jpegData(compressionQuality: CGFloat(quality) / 100.0) ?? Data()
        let base64 = compressedData.base64EncodedString()

        let result: [String: Any] = [
            "uri": "data:image/jpeg;base64,\(base64)",
            "width": Int(image.size.width),
            "height": Int(image.size.height),
            "base64": base64
        ]

        continuation.resume(returning: result)
    }
}

// MARK: - Video Recording Delegate

private class VideoRecordingDelegate: NSObject, AVCaptureFileOutputRecordingDelegate {
    let continuation: CheckedContinuation<[String: Any], Error>

    init(continuation: CheckedContinuation<[String: Any], Error>) {
        self.continuation = continuation
    }

    func fileOutput(_ output: AVCaptureFileOutput, didFinishRecordingTo outputFileURL: URL, from connections: [AVCaptureConnection], error: Error?) {
        if let error = error {
            continuation.resume(throwing: error)
            return
        }

        let asset = AVURLAsset(url: outputFileURL)
        let duration = CMTimeGetSeconds(asset.duration)

        let result: [String: Any] = [
            "uri": outputFileURL.absoluteString,
            "duration": duration
        ]

        continuation.resume(returning: result)
    }
}