package expo.modules.zxing

import com.mrousavy.camera.frameprocessors.Frame
import com.mrousavy.camera.frameprocessors.FrameProcessorPlugin

class ZxingFrameProcessorPlugin : FrameProcessorPlugin() {
  private val reader = createReader(thorough = false)

  override fun callback(frame: Frame, params: Map<String, Any>?): Any =
    reader.read(frame.imageProxy).toMaps()
}
