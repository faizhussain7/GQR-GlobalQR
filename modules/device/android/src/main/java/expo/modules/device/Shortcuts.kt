package expo.modules.device

import android.annotation.TargetApi
import android.content.Context
import android.content.Intent
import android.content.pm.ShortcutInfo
import android.graphics.drawable.Icon
import android.net.Uri
import android.os.Build

internal object Shortcuts {
  fun intent(context: Context, url: String): Intent =
    Intent(Intent.ACTION_VIEW, Uri.parse(url)).setPackage(context.packageName)

  @TargetApi(Build.VERSION_CODES.N_MR1)
  fun build(context: Context, id: String, label: String, url: String, icon: String): ShortcutInfo {
    val builder = ShortcutInfo.Builder(context, id)
      .setShortLabel(label.take(24).ifBlank { "GlobalQR" })
      .setLongLabel(label.take(48).ifBlank { "GlobalQR" })
      .setIcon(Icon.createWithResource(context, drawable(icon)))
      .setIntent(intent(context, url))
    // The launcher entry is whichever app icon alias is enabled right now.
    context.packageManager.getLaunchIntentForPackage(context.packageName)?.component?.let { builder.setActivity(it) }
    return builder.build()
  }

  private fun drawable(name: String) = when (name) {
    "torch" -> R.drawable.ic_shortcut_torch
    "photo" -> R.drawable.ic_shortcut_photo
    "my-code" -> R.drawable.ic_shortcut_code
    "create" -> R.drawable.ic_shortcut_create
    "history" -> R.drawable.ic_shortcut_history
    "scan" -> R.drawable.ic_shortcut_scan
    else -> R.drawable.ic_shortcut_recent
  }
}
