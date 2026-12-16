package expo.modules.zxing

import zxingcpp.BarcodeReader

private val FORMATS = setOf(
  BarcodeReader.Format.QR_CODE,
  BarcodeReader.Format.MICRO_QR_CODE,
  BarcodeReader.Format.EAN_13,
  BarcodeReader.Format.EAN_8,
  BarcodeReader.Format.UPC_A,
  BarcodeReader.Format.UPC_E,
  BarcodeReader.Format.CODE_128,
  BarcodeReader.Format.DATA_MATRIX,
  BarcodeReader.Format.AZTEC,
  BarcodeReader.Format.PDF_417,
  BarcodeReader.Format.CODE_39,
  BarcodeReader.Format.CODE_93,
  BarcodeReader.Format.ITF,
  BarcodeReader.Format.CODABAR,
  BarcodeReader.Format.DATA_BAR,
  BarcodeReader.Format.DATA_BAR_STK,
  BarcodeReader.Format.DATA_BAR_EXP,
  BarcodeReader.Format.DATA_BAR_EXP_STK,
  BarcodeReader.Format.DATA_BAR_LTD,
  BarcodeReader.Format.MAXI_CODE,
  BarcodeReader.Format.RMQR_CODE,
)

fun createReader(thorough: Boolean) = BarcodeReader(
  BarcodeReader.Options(
    formats = FORMATS,
    tryHarder = thorough,
    tryRotate = true,
    tryInvert = true,
    tryDownscale = thorough,
    textMode = BarcodeReader.TextMode.PLAIN,
  )
)

fun List<BarcodeReader.Result>.toMaps(): List<Map<String, String>> = mapNotNull { result ->
  val text = result.text
  if (text.isNullOrEmpty()) null else mapOf("text" to text, "format" to result.format.name)
}
