package expo.modules.device

import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.Drawable
import android.net.Uri
import android.net.wifi.WifiNetworkSuggestion
import android.os.Build
import android.provider.CalendarContract
import android.provider.ContactsContract
import android.provider.Settings
import android.util.Base64
import android.view.WindowManager
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.ByteArrayOutputStream

private const val ICON_SIZE = 144
private const val SHARED_IMAGE = "onSharedImage"

class DeviceModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("Device")

    Events(SHARED_IMAGE)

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
