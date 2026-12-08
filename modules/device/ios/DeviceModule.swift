import Contacts
import ContactsUI
import EventKit
import EventKitUI
import ExpoModulesCore
import NetworkExtension
import UIKit

private struct PaymentApp {
  let scheme: String
  let name: String
  let prefix: String
}

private let paymentApps = [
  PaymentApp(scheme: "bhim", name: "BHIM", prefix: "bhim://upi/pay"),
  PaymentApp(scheme: "credpay", name: "CRED", prefix: "credpay://upi/pay"),
  PaymentApp(scheme: "gpay", name: "Google Pay", prefix: "gpay://upi/pay"),
  PaymentApp(scheme: "paytmmp", name: "Paytm", prefix: "paytmmp://pay"),
  PaymentApp(scheme: "phonepe", name: "PhonePe", prefix: "phonepe://pay"),
]

private final class Dismisser: NSObject, CNContactViewControllerDelegate, EKEventEditViewDelegate {
  func contactViewController(_ viewController: CNContactViewController, didCompleteWith contact: CNContact?) {
    viewController.dismiss(animated: true)
  }

  func eventEditViewController(_ controller: EKEventEditViewController, didCompleteWith action: EKEventEditViewAction) {
    controller.dismiss(animated: true)
  }
}

public class DeviceModule: Module {
  private var shortcutObserver: NSObjectProtocol?
  private let dismisser = Dismisser()
  private var previousBrightness: CGFloat?

  public func definition() -> ModuleDefinition {
    Name("Device")

    Events("onSharedImage", "onShortcut")

    OnCreate {
      self.shortcutObserver = NotificationCenter.default.addObserver(forName: ShortcutInbox.name, object: nil, queue: .main) { [weak self] _ in
        self?.sendEvent("onShortcut", [:])
      }
    }

    OnDestroy {
      if let observer = self.shortcutObserver {
        NotificationCenter.default.removeObserver(observer)
      }
    }

    AsyncFunction("takeShortcutUrl") { () -> String? in
      let url = ShortcutInbox.pending
      ShortcutInbox.pending = nil
      return url
    }
    .runOnQueue(.main)

    AsyncFunction("setRecentShortcuts") { (items: [[String: String]]) in
      UIApplication.shared.shortcutItems = items.prefix(3).map { item in
        UIApplicationShortcutItem(
          type: "recent_\(item["id"] ?? "")",
          localizedTitle: item["label"] ?? "Recent scan",
          localizedSubtitle: nil,
          icon: UIApplicationShortcutIcon(systemImageName: "clock"),
          userInfo: ["url": (item["url"] ?? "") as NSString]
        )
      }
    }
    .runOnQueue(.main)

    AsyncFunction("takeSharedImage") { () -> String? in
      return nil
    }

    AsyncFunction("setFullBrightness") { (on: Bool) in
      if on {
        if self.previousBrightness == nil {
          self.previousBrightness = UIScreen.main.brightness
        }
        UIScreen.main.brightness = 1
      } else if let previous = self.previousBrightness {
        UIScreen.main.brightness = previous
        self.previousBrightness = nil
      }
    }
    .runOnQueue(.main)

    AsyncFunction("getUpiApps") { () -> [[String: String]] in
      return paymentApps
        .filter { app in
          guard let url = URL(string: "\(app.scheme)://") else { return false }
          return UIApplication.shared.canOpenURL(url)
        }
        .map { ["name": $0.name, "packageName": $0.scheme, "icon": ""] }
    }
    .runOnQueue(.main)

    AsyncFunction("payWith") { (url: String, scheme: String, promise: Promise) in
      guard
        let app = paymentApps.first(where: { $0.scheme == scheme }),
        let query = url.firstIndex(of: "?"),
        let target = URL(string: "\(app.prefix)\(url[query...])")
      else {
        promise.reject("ERR_DEVICE_PAY", "This payment link cannot be opened")
        return
      }
      UIApplication.shared.open(target, options: [:]) { opened in
        if opened {
          promise.resolve()
        } else {
          promise.reject("ERR_DEVICE_PAY", "The payment app did not open")
        }
      }
    }
    .runOnQueue(.main)

    AsyncFunction("addContact") { (name: String, phone: String, email: String, company: String, promise: Promise) in
      let contact = CNMutableContact()
      contact.givenName = name
      contact.organizationName = company
      if !phone.isEmpty {
        contact.phoneNumbers = [CNLabeledValue(label: CNLabelPhoneNumberMobile, value: CNPhoneNumber(stringValue: phone))]
      }
      if !email.isEmpty {
        contact.emailAddresses = [CNLabeledValue(label: CNLabelHome, value: email as NSString)]
      }

      let editor = CNContactViewController(forNewContact: contact)
      editor.delegate = self.dismisser
      self.present(UINavigationController(rootViewController: editor), promise)
    }
    .runOnQueue(.main)

    AsyncFunction("addEvent") { (title: String, location: String, begin: Double, end: Double, promise: Promise) in
      let store = EKEventStore()
      let show = {
        let event = EKEvent(eventStore: store)
        event.title = title
        event.location = location
        event.startDate = Date(timeIntervalSince1970: begin / 1000)
        event.endDate = Date(timeIntervalSince1970: end / 1000)

        let editor = EKEventEditViewController()
        editor.eventStore = store
        editor.event = event
        editor.editViewDelegate = self.dismisser
        self.present(editor, promise)
      }

      if #available(iOS 17.0, *) {
        show()
      } else {
        store.requestAccess(to: .event) { granted, _ in
          DispatchQueue.main.async {
            if granted {
              show()
            } else {
              promise.reject("ERR_DEVICE_CALENDAR", "Calendar access was not allowed")
            }
          }
        }
      }
    }
    .runOnQueue(.main)

    AsyncFunction("addWifi") { (ssid: String, password: String, security: String, hidden: Bool, promise: Promise) in
      let configuration = password.isEmpty
        ? NEHotspotConfiguration(ssid: ssid)
        : NEHotspotConfiguration(ssid: ssid, passphrase: password, isWEP: security.uppercased() == "WEP")
      configuration.hidden = hidden

      NEHotspotConfigurationManager.shared.apply(configuration) { error in
        let failure = error as NSError?
        promise.resolve(failure == nil || failure?.code == NEHotspotConfigurationError.alreadyAssociated.rawValue)
      }
    }
  }

  private func present(_ controller: UIViewController, _ promise: Promise) {
    guard let host = appContext?.utilities?.currentViewController() else {
      promise.reject("ERR_DEVICE_SCREEN", "There is no screen to show this on")
      return
    }
    host.present(controller, animated: true)
    promise.resolve()
  }
}
