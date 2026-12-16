package expo.modules.zxing

import android.os.SystemClock
import com.mrousavy.camera.frameprocessors.Frame
import com.mrousavy.camera.frameprocessors.FrameProcessorPlugin

class ZxingFrameProcessorPlugin : FrameProcessorPlugin() {
  private val reader = createReader(thorough = false)
  private val tracker = CodeTracker()

  override fun callback(frame: Frame, params: Map<String, Any>?): Any {
    val image = frame.imageProxy
    val found = reader.read(image).filter { !it.text.isNullOrEmpty() }

    val points = FloatArray(found.size * 8)
    found.forEachIndexed { index, result ->
      val position = result.position
      listOf(position.topLeft, position.topRight, position.bottomRight, position.bottomLeft)
        .forEachIndexed { corner, point ->
          points[index * 8 + corner * 2] = point.x.toFloat()
          points[index * 8 + corner * 2 + 1] = point.y.toFloat()
        }
    }

    val crop = image.cropRect
    val sideways = image.imageInfo.rotationDegrees % 180 != 0
    val width = (if (sideways) crop.height() else crop.width()).toFloat()
    val height = (if (sideways) crop.width() else crop.height()).toFloat()

    return tracker.update(
      found.map { it.text!! }.toTypedArray(),
      found.map { it.format.name }.toTypedArray(),
      points,
      width,
      height,
      SystemClock.elapsedRealtime()
    ).map { code ->
      mapOf(
        "id" to code.id,
        "text" to code.text,
        "format" to code.format,
        "seen" to code.seen,
        "points" to code.corners.map { it.toDouble() },
        "aspect" to (width / height).toDouble()
      )
    }
  }
}
