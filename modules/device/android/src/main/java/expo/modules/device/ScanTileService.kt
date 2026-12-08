package expo.modules.device

import android.app.PendingIntent
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.service.quicksettings.TileService

abstract class LaunchTileService : TileService() {
  protected abstract fun target(): Intent?

  @Suppress("DEPRECATION")
  override fun onClick() {
    super.onClick()
    val intent = target()?.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK) ?: return

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      startActivityAndCollapse(
        PendingIntent.getActivity(this, 0, intent, PendingIntent.FLAG_IMMUTABLE)
      )
    } else {
      startActivityAndCollapse(intent)
    }
  }
}

class ScanTileService : LaunchTileService() {
  override fun target() = packageManager.getLaunchIntentForPackage(packageName)
}

class MyCodeTileService : LaunchTileService() {
  override fun target() = Intent(Intent.ACTION_VIEW, Uri.parse("globalqr://my-code")).setPackage(packageName)
}

class PhotoTileService : LaunchTileService() {
  override fun target() = Shortcuts.intent(this, "globalqr://shortcut?action=photo")
}

class CreateTileService : LaunchTileService() {
  override fun target() = Shortcuts.intent(this, "globalqr://shortcut?action=create")
}
