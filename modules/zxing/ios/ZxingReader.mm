#import "ZxingReader.h"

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
    case MAXICODE: return @"MAXICODE";
    case RMQR_CODE: return @"RMQR_CODE";
    default: return @"UNKNOWN";
  }
}

@implementation ZxingReader {
  ZXIBarcodeReader* _reader;
}

- (instancetype)initWithThorough:(BOOL)thorough {
  if (self = [super init]) {
    ZXIReaderOptions* options = [[ZXIReaderOptions alloc] init];
    options.formats = @[ @(QR_CODE), @(MICRO_QR_CODE), @(EAN_13), @(EAN_8), @(UPC_A), @(UPC_E),
                         @(CODE_128), @(DATA_MATRIX), @(AZTEC), @(PDF_417),
                         @(CODE_39), @(CODE_93), @(ITF), @(CODABAR), @(DATA_BAR), @(DATA_BAR_EXPANDED),
                         @(DATA_BAR_LIMITED), @(MAXICODE), @(RMQR_CODE) ];
    options.tryHarder = thorough;
    options.tryRotate = YES;
    options.tryInvert = YES;
    options.tryDownscale = thorough;
    options.textMode = ZXITextModePlain;
    _reader = [[ZXIBarcodeReader alloc] initWithOptions:options];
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

- (NSArray*)readPixelBuffer:(CVPixelBufferRef)buffer {
  return [self map:[_reader readCVPixelBuffer:buffer error:nil]];
}

@end
