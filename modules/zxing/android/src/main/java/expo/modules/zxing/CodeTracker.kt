package expo.modules.zxing

import androidx.annotation.Keep

@Keep
class TrackedCode(
  val id: Int,
  val text: String,
  val format: String,
  val seen: Boolean,
  val corners: FloatArray
)

@Keep
class CodeTracker {
  private val handle = create()

  external fun create(): Long

  external fun destroy(handle: Long)

  external fun update(
    handle: Long,
    texts: Array<String>,
    formats: Array<String>,
    points: FloatArray,
    width: Float,
    height: Float,
    now: Long
  ): Array<TrackedCode>

  fun update(texts: Array<String>, formats: Array<String>, points: FloatArray, width: Float, height: Float, now: Long) =
    update(handle, texts, formats, points, width, height, now)

  protected fun finalize() = destroy(handle)

  companion object {
    init {
      System.loadLibrary("gqrtracker")
    }
  }
}
