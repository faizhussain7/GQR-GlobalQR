import ExpoModulesCore
import UIKit

enum ShortcutInbox {
  static let name = Notification.Name("GlobalQRShortcut")
  static var pending: String?
}

public class ShortcutSubscriber: ExpoAppDelegateSubscriber {
  public func application(
    _ application: UIApplication,
    performActionFor shortcutItem: UIApplicationShortcutItem,
    completionHandler: @escaping (Bool) -> Void
  ) {
    guard let url = shortcutItem.userInfo?["url"] as? String else {
      completionHandler(false)
      return
    }
    ShortcutInbox.pending = url
    NotificationCenter.default.post(name: ShortcutInbox.name, object: nil)
    completionHandler(true)
  }
}
