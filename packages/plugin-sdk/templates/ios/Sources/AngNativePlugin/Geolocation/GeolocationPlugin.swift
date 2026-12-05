/**
 * Geolocation Plugin for iOS
 *
 * Provides location services using CoreLocation framework.
 */
import Foundation
import CoreLocation

public class GeolocationPlugin: BasePlugin, GeolocationCapability {
    public let id = "angnative.geolocation"
    public let version = "1.0.0"
    public let capabilities = ["geolocation"]

    private let locationManager = CLLocationManager()
    private var pendingPositionContinuation: CheckedContinuation<[String: Any], Error>?
    private var watchCallbacks: [Int: (CLLocation) -> Void] = [:]
    private var nextWatchId = 1

    public override func initialize(config: [String: Any]) async throws {
        locationManager.delegate = self
        locationManager.desiredAccuracy = kCLLocationAccuracyBest
    }

    public func invoke(capability: String, method: String, args: [String: Any]) async throws -> Any {
        switch method {
        case "getCurrentPosition": return try await getCurrentPosition(args)
        case "watchPosition": return try await watchPosition(args)
        case "clearWatch": return try await clearWatch(args)
        case "checkPermissions": return try await checkPermissions()
        case "requestPermissions": return try await requestPermissions(args)
        default:
            throw NSError(domain: "GeolocationPlugin", code: -1, userInfo: [NSLocalizedDescriptionKey: "Unknown method"])
        }
    }

    // MARK: - GeolocationCapability

    public func getCurrentPosition(args: [String: Any]) async throws -> [String: Any] {
        let enableHighAccuracy = (args["enableHighAccuracy"] as? Bool) ?? true
        let timeout = (args["timeout"] as? TimeInterval) ?? 10
        let maximumAge = (args["maximumAge"] as? TimeInterval) ?? 0

        let status = CLLocationManager.authorizationStatus()
        guard status == .authorizedWhenInUse || status == .authorizedAlways else {
            throw NSError(domain: "GeolocationPlugin", code: -1, userInfo: [NSLocalizedDescriptionKey: "Location permission not granted"])
        }

        locationManager.desiredAccuracy = enableHighAccuracy ? kCLLocationAccuracyBest : kCLLocationAccuracyHundredMeters

        return try await withCheckedThrowingContinuation { continuation in
            self.pendingPositionContinuation = continuation

            // Set a timeout
            DispatchQueue.main.asyncAfter(deadline: .now() + (args["timeout"] as? TimeInterval ?? 10)) {
                if self.pendingPositionContinuation != nil {
                    self.pendingPositionContinuation?.resume(throwing: NSError(domain: "GeolocationPlugin", code: -1, userInfo: [NSLocalizedDescriptionKey: "Timeout getting location"]))
                    self.pendingPositionContinuation = nil
                }
            }

            locationManager.requestLocation()
        }
    }

    public func watchPosition(args: [String: Any]) async throws -> [String: Int] {
        let enableHighAccuracy = (args["enableHighAccuracy"] as? Bool) ?? true
        let distanceFilter = (args["distanceFilter"] as? CLLocationDistance) ?? 10

        let status = CLLocationManager.authorizationStatus()
        guard status == .authorizedWhenInUse || status == .authorizedAlways else {
            throw NSError(domain: "GeolocationPlugin", code: -1, userInfo: [NSLocalizedDescriptionKey: "Location permission not granted"])
        }

        let watchId = nextWatchId
        nextWatchId += 1

        locationManager.desiredAccuracy = enableHighAccuracy ? kCLLocationAccuracyBest : kCLLocationAccuracyHundredMeters
        locationManager.distanceFilter = distanceFilter
        locationManager.startUpdatingLocation()

        return ["watchId": watchId]
    }

    public func clearWatch(args: [String: Any]) async throws -> [String: Any] {
        let watchId = (args["watchId"] as? Int) ?? 0

        // In a full implementation, we'd stop updates for specific watchId
        // For now, just stop all updates if no more watchers
        locationManager.stopUpdatingLocation()

        return [:]
    }

    public func checkPermissions() async throws -> [String: Bool] {
        let status = CLLocationManager.authorizationStatus()

        let location = (status == .authorizedWhenInUse || status == .authorizedAlways)
        let locationBackground = (status == .authorizedAlways)

        return ["location": location, "locationBackground": locationBackground]
    }

    public func requestPermissions(args: [String: Any]) async throws -> [String: Bool] {
        let background = (args["background"] as? Bool) ?? false

        if background {
            locationManager.requestAlwaysAuthorization()
        } else {
            locationManager.requestWhenInUseAuthorization()
        }

        // In real implementation, we'd wait for delegate callback
        // For now, just return current status
        return try await checkPermissions()
    }
}

// MARK: - CLLocationManagerDelegate

extension GeolocationPlugin: CLLocationManagerDelegate {
    public func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let location = locations.last else { return }

        // Handle single position request
        if let continuation = pendingPositionContinuation {
            pendingPositionContinuation = nil

            let result: [String: Any] = [
                "latitude": location.coordinate.latitude,
                "longitude": location.coordinate.longitude,
                "altitude": location.altitude,
                "accuracy": location.horizontalAccuracy,
                "altitudeAccuracy": location.verticalAccuracy,
                "heading": location.course >= 0 ? location.course : 0,
                "speed": location.speed >= 0 ? location.speed : 0,
                "timestamp": Int(location.timestamp.timeIntervalSince1970 * 1000)
            ]

            continuation.resume(returning: result)
        }

        // Note: In a full implementation, we'd emit positionChanged events for watchers
    }

    public func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        if let continuation = pendingPositionContinuation {
            pendingPositionContinuation = nil
            continuation.resume(throwing: error)
        }
    }

    public func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        // Handle authorization changes
    }
}