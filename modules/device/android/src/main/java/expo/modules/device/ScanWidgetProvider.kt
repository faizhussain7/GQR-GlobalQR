package expo.modules.device

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews

class ScanWidgetProvider : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    val views = RemoteViews(context.packageName, R.layout.globalqr_widget)
    val buttons = listOf(
      R.id.widget_scan to "scan",
      R.id.widget_photo to "photo",
      R.id.widget_code to "my-code",
      R.id.widget_create to "create"
    )
    buttons.forEachIndexed { index, (view, action) ->
      val intent = Shortcuts.intent(context, "globalqr://shortcut?action=$action").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      views.setOnClickPendingIntent(
        view,
        PendingIntent.getActivity(context, index, intent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
      )
    }
    ids.forEach { manager.updateAppWidget(it, views) }
  }
}
