/**
 * Push Notifications Plugin for iOS
 *
 * Provides push notification functionality using UserNotifications and Firebase Cloud Messaging.
 */
import Foundation
import UserNotifications
import FirebaseMessaging

public class PushPlugin: BasePlugin, PushCapability {
    public let id = "angnative.push"
    public let version = "1.0.0"
    public let capabilities = ["push"]

    public override func initialize(config: [String: Any]) async throws {
        try await setupNotifications()
        setupFirebaseMessaging()
    }

    private func setupNotifications() async throws {
        let center = UNUserNotificationCenter.current()
        center.delegate = self

        let settings = await center.notificationSettings()
        if settings.authorizationStatus == .notDetermined {
            let granted = try await center.requestAuthorization(options: [.alert, .badge, .sound])
            if !granted {
                throw NSError(domain: "PushPlugin", code: -1, userInfo: [NSLocalizedDescriptionKey: "Notification permission denied"])
            }
        }

        // Register for remote notifications
        await UIApplication.shared.registerForRemoteNotifications()
    }

    private func setupFirebaseMessaging() {
        Messaging.messaging().delegate = self

        // Set APNS token
        Messaging.messaging().apnsToken = UIApplication.shared.delegate?.window??.rootViewController?.view.window?.windowScene?.session.configuration.name as? Data

        // Listen for token refresh
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(tokenRefreshNotification(_:)),
            name: .MessagingRegistrationTokenRefreshed,
            object: nil
        )
    }

    @objc private func tokenRefreshNotification(_ notification: Notification) {
        if let token = Messaging.messaging().fcmToken {
            // Emit tokenReceived event
            emitEvent("tokenReceived", payload: ["token": token])
        }
    }

    public func invoke(capability: String, method: String, args: [String: Any]) async throws -> Any {
        switch method {
        case "register": return try await register(args)
        case "unregister": return try await unregister()
        case "subscribeToTopic": return try await subscribeToTopic(args)
        case "unsubscribeFromTopic": return try await unsubscribeFromTopic(args)
        case "checkPermissions": return try await checkPermissions()
        case "requestPermissions": return try await requestPermissions()
        case "getToken": return try await getToken()
        default:
            throw NSError(domain: "PushPlugin", code: -1, userInfo: [NSLocalizedDescriptionKey: "Unknown method"])
        }
    }

    // MARK: - PushCapability

    public func register(args: [String: Any]) async throws -> [String: String] {
        let topics = (args["topics"] as? [String]) ?? []

        // Subscribe to topics
        for topic in topics {
            Messaging.messaging().subscribe(toTopic: topic) { error in
                if let error = error {
                    print("Failed to subscribe to topic \(topic): \(error)")
                }
            }
        }

        let token = Messaging.messaging().fcmToken ?? ""
        return ["token": token]
    }

    public func unregister() async throws {
        // In real implementation, unsubscribe from all topics
    }

    public func subscribeToTopic(args: [String: Any]) async throws {
        guard let topic = args["topic"] as? String else {
            throw NSError(domain: "PushPlugin", code: -1, userInfo: [NSLocalizedDescriptionKey: "Topic required"])
        }

        Messaging.messaging().subscribe(toTopic: topic) { error in
            if let error = error {
                print("Failed to subscribe to topic \(topic): \(error)")
            }
        }
    }

    public func unsubscribeFromTopic(args: [String: Any]) async throws {
        guard let topic = args["topic"] as? String else {
            throw NSError(domain: "PushPlugin", code: -1, userInfo: [NSLocalizedDescriptionKey: "Topic required"])
        }

        Messaging.messaging().unsubscribe(fromTopic: topic) { error in
            if let error = error {
                print("Failed to unsubscribe from topic \(topic): \(error)")
            }
        }
    }

    public func checkPermissions() async throws -> [String: Bool] {
        let center = UNUserNotificationCenter.current()
        let settings = await center.notificationSettings()

        let notifications = settings.authorizationStatus == .authorized
        let push = true // FCM is available if app is configured

        return ["notifications": notifications, "push": push]
    }

    public func requestPermissions() async throws -> [String: Bool] {
        let center = UNUserNotificationCenter.current()
        let granted = try await center.requestAuthorization(options: [.alert, .badge, .sound])

        // Register for remote notifications
        await UIApplication.shared.registerForRemoteNotifications()

        return ["notifications": granted, "push": true]
    }

    public func getToken() async throws -> [String: String] {
        let token = Messaging.messaging().fcmToken ?? ""
        return ["token": token]
    }

    // MARK: - Event Helpers

    private func emitEvent(_ event: String, payload: [String: Any]) {
        // In real implementation, this would use the event bridge to JS
        print("PushPlugin event: \(event) - \(payload)")
    }
}

// MARK: - UNUserNotificationCenterDelegate

extension PushPlugin: UNUserNotificationCenterDelegate {
    public func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification, withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        // Show notification even when app is in foreground
        completionHandler([.banner, .badge, .sound])
    }

    public func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse, withCompletionHandler completionHandler: @escaping () -> Void) {
        let notification = response.notification
        let userInfo = notification.request.content.userInfo

        let payload: [String: Any] = [
            "title": notification.request.content.title,
            "body": notification.request.content.body,
            "data": userInfo,
            "actionId": response.actionIdentifier
        ]

        emitEvent("notificationOpened", payload: payload)
        completionHandler()
    }
}

// MARK: - MessagingDelegate

extension PushPlugin: MessagingDelegate {
    public func messaging(_ messaging: Messaging, didReceiveRegistrationToken fcmToken: String?) {
        if let token = fcmToken {
            emitEvent("tokenReceived", payload: ["token": token])
        }
    }

    public func messaging(_ messaging: Messaging, didReceive remoteMessage: MessagingRemoteMessage) {
        let payload: [String: Any] = [
            "title": remoteMessage.notification?.title ?? "",
            "body": remoteMessage.notification?.body ?? "",
            "data": remoteMessage.appData,
            "tapAction": ""
        ]

        emitEvent("notificationReceived", payload: payload)
    }
}