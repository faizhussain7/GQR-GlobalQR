#import "ZxingReader.h"

#import <QuartzCore/QuartzCore.h>

#include <memory>
#include <string>
#include <vector>

#include "CodeTracker.hpp"

#if __has_include(<ZXingCpp/ZXIBarcodeReader.h>)
#import <ZXingCpp/ZXIBarcodeReader.h>
#else
#import "ZXIBarcodeReader.h"
#endif

static NSString* FormatName(ZXIFormat format) {
  switch (format) {
    case QR_CODE: return @"QR_CODE";
    case MICRO_QR_CODE: return @"MICRO_QR_CODE";
    case EAN_13: return @"EAN_13";
    case EAN_8: return @"EAN_8";
    case UPC_A: return @"UPC_A";
    case UPC_E: return @"UPC_E";
    case CODE_128: return @"CODE_128";
    case DATA_MATRIX: return @"DATA_MATRIX";
    case AZTEC: return @"AZTEC";
    case PDF_417: return @"PDF_417";
    case CODE_39: return @"CODE_39";
    case CODE_93: return @"CODE_93";
    case ITF: return @"ITF";
    case CODABAR: return @"CODABAR";
    case DATA_BAR: return @"DATA_BAR";
    case DATA_BAR_EXPANDED: return @"DATA_BAR_EXPANDED";
    case DATA_BAR_LIMITED: return @"DATA_BAR_LIMITED";
    case DATA_BAR_STACKED: return @"DATA_BAR_STACKED";
    case DATA_BAR_EXPANDED_STACKED: return @"DATA_BAR_EXPANDED_STACKED";
    case MAXICODE: return @"MAXICODE";
    case RMQR_CODE: return @"RMQR_CODE";
    default: return @"UNKNOWN";
  }
}

static std::string Pack(NSString* value) {
  const char* bytes = value.UTF8String;
  return std::string(bytes, [value lengthOfBytesUsingEncoding:NSUTF8StringEncoding]);
}

static NSString* Unpack(const std::string& value) {
  NSString* text = [[NSString alloc] initWithBytes:value.data() length:value.size() encoding:NSUTF8StringEncoding];
  return text ?: @"";
}

@implementation ZxingReader {
  ZXIBarcodeReader* _reader;
  std::unique_ptr<gqr::CodeTracker> _tracker;
}

- (instancetype)initWithThorough:(BOOL)thorough {
  if (self = [super init]) {
    ZXIReaderOptions* options = [[ZXIReaderOptions alloc] init];
    options.formats = @[ @(QR_CODE), @(MICRO_QR_CODE), @(EAN_13), @(EAN_8), @(UPC_A), @(UPC_E),
                         @(CODE_128), @(DATA_MATRIX), @(AZTEC), @(PDF_417),
                         @(CODE_39), @(CODE_93), @(ITF), @(CODABAR), @(DATA_BAR), @(DATA_BAR_EXPANDED),
                         @(DATA_BAR_LIMITED), @(MAXICODE), @(RMQR_CODE),
                         @(DATA_BAR_STACKED), @(DATA_BAR_EXPANDED_STACKED) ];
    options.tryHarder = thorough;
    options.tryRotate = YES;
    options.tryInvert = YES;
    options.tryDownscale = thorough;
    options.textMode = ZXITextModePlain;
    _reader = [[ZXIBarcodeReader alloc] initWithOptions:options];
    _tracker = std::make_unique<gqr::CodeTracker>();
  }
  return self;
}

- (NSArray*)map:(NSArray<ZXIResult*>*)results {
  NSMutableArray* mapped = [NSMutableArray array];
  for (ZXIResult* result in results) {
    if (result.text.length > 0) {
      [mapped addObject:@{@"text" : result.text, @"format" : FormatName(result.format)}];
    }
  }
  return mapped;
}

- (NSArray*)readImage:(CGImageRef)image {
  return [self map:[_reader readCGImage:image error:nil]];
}

- (NSArray*)trackPixelBuffer:(CVPixelBufferRef)buffer rotation:(int)rotation {
  std::vector<gqr::Detection> detections;
  for (ZXIResult* result in [_reader readCVPixelBuffer:buffer error:nil]) {
    if (result.text.length == 0) continue;
    ZXIPosition* position = result.position;
    ZXIPoint* points[] = {position.topLeft, position.topRight, position.bottomRight, position.bottomLeft};
    gqr::Detection detection{Pack(result.text), Pack(FormatName(result.format)), {}};
    for (int corner = 0; corner < 4; corner++) {
      detection.corners[corner] = {static_cast<float>(points[corner].x), static_cast<float>(points[corner].y)};
    }
    detections.push_back(detection);
  }

  const gqr::Frame frame{.width = static_cast<float>(CVPixelBufferGetWidth(buffer)),
                         .height = static_cast<float>(CVPixelBufferGetHeight(buffer)),
                         .rotation = rotation};
  const float aspect = frame.uprightAspect();
  const gqr::Millis now{static_cast<long long>(CACurrentMediaTime() * 1000)};

  NSMutableArray* mapped = [NSMutableArray array];
  for (const auto& track : _tracker->update(detections, frame, now)) {
    NSMutableArray* corners = [NSMutableArray arrayWithCapacity:8];
    for (const auto& point : track.corners) {
      [corners addObject:@(point.x)];
      [corners addObject:@(point.y)];
    }
    [mapped addObject:@{
      @"id" : @(track.id),
      @"text" : Unpack(track.key),
      @"format" : Unpack(track.format),
      @"seen" : @(track.seen),
      @"points" : corners,
      @"aspect" : @(aspect)
    }];
  }
  return mapped;
}

@end
