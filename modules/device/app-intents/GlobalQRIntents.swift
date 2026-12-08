import AppIntents
import UIKit

// Compiled into the app target by modules/device/app.plugin.js, so Siri, Spotlight,
// the Shortcuts app and the Action button can find these.

@MainActor
private func openGlobalQR(_ action: String) {
  guard let url = URL(string: "globalqr://shortcut?action=\(action)") else { return }
  UIApplication.shared.open(url, options: [:], completionHandler: nil)
}

struct ScanCodeIntent: AppIntent {
  static let title: LocalizedStringResource = "Scan a code"
  static let openAppWhenRun = true

  @MainActor
  func perform() async throws -> some IntentResult {
    openGlobalQR("scan")
    return .result()
  }
}

struct ScanPhotoIntent: AppIntent {
  static let title: LocalizedStringResource = "Scan a photo"
  static let openAppWhenRun = true

  @MainActor
  func perform() async throws -> some IntentResult {
    openGlobalQR("photo")
    return .result()
  }
}

struct MyCodeIntent: AppIntent {
  static let title: LocalizedStringResource = "Show my code"
  static let openAppWhenRun = true

  @MainActor
  func perform() async throws -> some IntentResult {
    openGlobalQR("my-code")
    return .result()
  }
}

struct CreateCodeIntent: AppIntent {
  static let title: LocalizedStringResource = "Create a code"
  static let openAppWhenRun = true

  @MainActor
  func perform() async throws -> some IntentResult {
    openGlobalQR("create")
    return .result()
  }
}

struct ScanHistoryIntent: AppIntent {
  static let title: LocalizedStringResource = "Open scan history"
  static let openAppWhenRun = true

  @MainActor
  func perform() async throws -> some IntentResult {
    openGlobalQR("history")
    return .result()
  }
}

struct GlobalQRShortcuts: AppShortcutsProvider {
  static var appShortcuts: [AppShortcut] {
    AppShortcut(
      intent: ScanCodeIntent(),
      phrases: ["Scan a code with \(.applicationName)"],
      shortTitle: "Scan",
      systemImageName: "qrcode.viewfinder"
    )
    AppShortcut(
      intent: ScanPhotoIntent(),
      phrases: ["Scan a photo with \(.applicationName)"],
      shortTitle: "Scan photo",
      systemImageName: "photo"
    )
    AppShortcut(
      intent: MyCodeIntent(),
      phrases: ["Show my code in \(.applicationName)"],
      shortTitle: "My code",
      systemImageName: "qrcode"
    )
    AppShortcut(
      intent: CreateCodeIntent(),
      phrases: ["Create a code in \(.applicationName)"],
      shortTitle: "Create",
      systemImageName: "plus.square"
    )
    AppShortcut(
      intent: ScanHistoryIntent(),
      phrases: ["Open history in \(.applicationName)"],
      shortTitle: "History",
      systemImageName: "clock"
    )
  }
}
