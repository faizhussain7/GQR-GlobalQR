import ExpoModulesCore
import UIKit

private let maxSide: CGFloat = 2048

public class ZxingModule: Module {
  public func definition() -> ModuleDefinition {
    Name("Zxing")

    AsyncFunction("decodeImage") { (url: URL) -> [[String: String]] in
      guard let image = UIImage(contentsOfFile: url.path) else {
        throw Exception(name: "ERR_ZXING_IMAGE", description: "Could not read the image")
      }
      let ratio = min(1, maxSide / max(image.size.width, image.size.height))
      let size = CGSize(width: image.size.width * ratio, height: image.size.height * ratio)
      let format = UIGraphicsImageRendererFormat()
      format.scale = 1
      format.opaque = true
      let upright = UIGraphicsImageRenderer(size: size, format: format).image { context in
        UIColor.white.setFill()
        context.fill(CGRect(origin: .zero, size: size))
        image.draw(in: CGRect(origin: .zero, size: size))
      }
      guard let cgImage = upright.cgImage else { return [] }
      return ZxingReader(thorough: true).read(image: cgImage)
    }
  }
}
