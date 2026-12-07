package expo.modules.zxing

import android.graphics.Bitmap
import android.graphics.ImageDecoder
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Build
import com.mrousavy.camera.frameprocessors.FrameProcessorPluginRegistry
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlin.math.max

private const val MAX_SIDE = 2048

class ZxingModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("Zxing")

    OnCreate { registerFrameProcessor() }

    AsyncFunction("decodeImage") { uri: String ->
      createReader(thorough = true).read(load(Uri.parse(uri))).toMaps()
    }
  }

  private fun load(uri: Uri): Bitmap {
    val resolver = appContext.reactContext?.contentResolver
      ?: throw CodedException("ERR_ZXING_CONTEXT", "App context is not available", null)

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
      return ImageDecoder.decodeBitmap(ImageDecoder.createSource(resolver, uri)) { decoder, info, _ ->
        decoder.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
        val side = max(info.size.width, info.size.height)
        if (side > MAX_SIDE) {
          decoder.setTargetSize(info.size.width * MAX_SIDE / side, info.size.height * MAX_SIDE / side)
        }
      }.copy(Bitmap.Config.ARGB_8888, false)
    }

    return resolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it) }
      ?: throw CodedException("ERR_ZXING_IMAGE", "Could not read the image", null)
  }

  companion object {
    private var registered = false

    @Synchronized
    private fun registerFrameProcessor() {
      if (registered) return
      FrameProcessorPluginRegistry.addFrameProcessorPlugin("scanZxing") { _, _ -> ZxingFrameProcessorPlugin() }
      registered = true
    }
  }
}
