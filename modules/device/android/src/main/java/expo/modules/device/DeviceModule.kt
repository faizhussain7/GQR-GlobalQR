package expo.modules.device

import android.app.StatusBarManager
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.ShortcutManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.Drawable
import android.graphics.drawable.Icon
import android.net.Uri
import android.net.wifi.WifiNetworkSuggestion
import android.os.Build
import android.provider.CalendarContract
import android.provider.ContactsContract
import android.provider.Settings
import android.util.Base64
import android.view.WindowManager
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.ByteArrayOutputStream

private const val ICON_SIZE = 144
private const val SHARED_IMAGE = "onSharedImage"

class DeviceModule : Module() {
  private val app: Context
    get() = appContext.reactContext ?: throw CodedException("ERR_DEVICE_CONTEXT", "App context is not available", null)

  override fun definition() = ModuleDefinition {
    Name("Device")

    Events(SHARED_IMAGE)

    AsyncFunction("getShortcutSupport") {
      val pin = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
        app.getSystemService(ShortcutManager::class.java)?.isRequestPinShortcutSupported == true
      val widget = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
        AppWidgetManager.getInstance(app).isRequestPinAppWidgetSupported
      mapOf("pin" to pin, "widget" to widget, "tile" to (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU))
    }

    AsyncFunction("setRecentShortcuts") { items: List<Map<String, String>> ->
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N_MR1) {
        val recent = items.take(3).map {
          Shortcuts.build(app, "recent_${it["id"]}", it["label"].orEmpty(), it["url"].orEmpty(), "recent")
        }
        app.getSystemService(ShortcutManager::class.java)?.setDynamicShortcuts(recent)
      }
      Unit
    }

    AsyncFunction("pinShortcut") { id: String, label: String, url: String, icon: String ->
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        val manager = app.getSystemService(ShortcutManager::class.java)
        manager != null && manager.isRequestPinShortcutSupported &&
          manager.requestPinShortcut(Shortcuts.build(app, "pin_$id", label, url, icon), null)
      } else {
        false
      }
    }

    AsyncFunction("pinWidget") {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        val manager = AppWidgetManager.getInstance(app)
        manager.isRequestPinAppWidgetSupported &&
          manager.requestPinAppWidget(ComponentName(app, ScanWidgetProvider::class.java), null, null)
      } else {
        false
      }
    }

    AsyncFunction("addQuickTile") { name: String, promise: Promise ->
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
        promise.resolve(false)
      } else {
        val (service, label) = when (name) {
          "my-code" -> MyCodeTileService::class.java to "My code"
          "photo" -> PhotoTileService::class.java to "Scan photo"
          "create" -> CreateTileService::class.java to "Create code"
          else -> ScanTileService::class.java to "Scan code"
        }
        app.getSystemService(StatusBarManager::class.java).requestAddTileService(
          ComponentName(app, service),
          label,
          Icon.createWithResource(app, R.drawable.ic_scan_tile),
          app.mainExecutor
        ) { result ->
          promise.resolve(
            result == StatusBarManager.TILE_ADD_REQUEST_RESULT_TILE_ADDED ||
              result == StatusBarManager.TILE_ADD_REQUEST_RESULT_TILE_ALREADY_ADDED
          )
        }
      }
    }.runOnQueue(Queues.MAIN)

    OnNewIntent { intent ->
      takeImage(intent)?.let { sendEvent(SHARED_IMAGE, mapOf("uri" to it)) }
    }

    AsyncFunction("setFullBrightness") { on: Boolean ->
      val window = appContext.throwingActivity.window
      window.attributes = window.attributes.apply {
        screenBrightness = if (on) 1f else WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE
      }
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("takeSharedImage") {
      appContext.currentActivity?.intent?.let { takeImage(it) }
    }

    AsyncFunction("getUpiApps") {
      val manager = appContext.reactContext?.packageManager
        ?: throw CodedException("ERR_DEVICE_CONTEXT", "App context is not available", null)

      manager.queryIntentActivities(Intent(Intent.ACTION_VIEW, Uri.parse("upi://pay")), 0)
        .distinctBy { it.activityInfo.packageName }
        .map {
          mapOf(
            "name" to it.loadLabel(manager).toString(),
            "packageName" to it.activityInfo.packageName,
            "icon" to encode(it.loadIcon(manager))
          )
        }
        .sortedBy { it.getValue("name").lowercase() }
    }

    AsyncFunction("payWith") { url: String, packageName: String ->
      start(Intent(Intent.ACTION_VIEW, Uri.parse(url)).setPackage(packageName))
    }

    AsyncFunction("addContact") { name: String, phone: String, email: String, company: String ->
      start(
        Intent(ContactsContract.Intents.Insert.ACTION).apply {
          type = ContactsContract.RawContacts.CONTENT_TYPE
          putExtra(ContactsContract.Intents.Insert.NAME, name)
          putExtra(ContactsContract.Intents.Insert.PHONE, phone)
          putExtra(ContactsContract.Intents.Insert.EMAIL, email)
          putExtra(ContactsContract.Intents.Insert.COMPANY, company)
        }
      )
    }

    AsyncFunction("addEvent") { title: String, location: String, begin: Double, end: Double ->
      start(
        Intent(Intent.ACTION_INSERT, CalendarContract.Events.CONTENT_URI).apply {
          putExtra(CalendarContract.Events.TITLE, title)
          putExtra(CalendarContract.Events.EVENT_LOCATION, location)
          putExtra(CalendarContract.EXTRA_EVENT_BEGIN_TIME, begin.toLong())
          putExtra(CalendarContract.EXTRA_EVENT_END_TIME, end.toLong())
        }
      )
    }

    AsyncFunction("addWifi") { ssid: String, password: String, security: String, hidden: Boolean ->
      val kind = security.uppercase()
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R || kind == "WEP") {
        false
      } else {
        val network = WifiNetworkSuggestion.Builder().setSsid(ssid).setIsHiddenSsid(hidden)
        if (password.isNotEmpty()) {
          if (kind == "SAE" || kind == "WPA3") network.setWpa3Passphrase(password)
          else network.setWpa2Passphrase(password)
        }
        start(
          Intent(Settings.ACTION_WIFI_ADD_NETWORKS)
            .putParcelableArrayListExtra(Settings.EXTRA_WIFI_NETWORK_LIST, arrayListOf(network.build()))
        )
        true
      }
    }
  }

  private fun start(intent: Intent) {
    appContext.throwingActivity.startActivity(intent)
  }

  @Suppress("DEPRECATION")
  private fun takeImage(intent: Intent): String? {
    if (intent.action != Intent.ACTION_SEND || intent.type?.startsWith("image/") != true) return null
    val uri = intent.getParcelableExtra<Uri>(Intent.EXTRA_STREAM) ?: return null
    intent.removeExtra(Intent.EXTRA_STREAM)
    return uri.toString()
  }

  private fun encode(drawable: Drawable): String {
    val bitmap = Bitmap.createBitmap(ICON_SIZE, ICON_SIZE, Bitmap.Config.ARGB_8888)
    drawable.setBounds(0, 0, ICON_SIZE, ICON_SIZE)
    drawable.draw(Canvas(bitmap))
    val bytes = ByteArrayOutputStream()
    bitmap.compress(Bitmap.CompressFormat.PNG, 100, bytes)
    return "data:image/png;base64," + Base64.encodeToString(bytes.toByteArray(), Base64.NO_WRAP)
  }
}
