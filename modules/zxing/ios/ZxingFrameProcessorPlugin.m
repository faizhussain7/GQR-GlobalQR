#import <VisionCamera/Frame.h>
#import <VisionCamera/FrameProcessorPlugin.h>
#import <VisionCamera/FrameProcessorPluginRegistry.h>

#import "ZxingReader.h"

@interface ZxingFrameProcessorPlugin : FrameProcessorPlugin
@end

@implementation ZxingFrameProcessorPlugin {
  ZxingReader* _reader;
}

- (instancetype)initWithProxy:(VisionCameraProxyHolder*)proxy withOptions:(NSDictionary*)options {
  if (self = [super initWithProxy:proxy withOptions:options]) {
    _reader = [[ZxingReader alloc] initWithThorough:NO];
  }
  return self;
}

- (id)callback:(Frame*)frame withArguments:(NSDictionary*)arguments {
  CVPixelBufferRef buffer = CMSampleBufferGetImageBuffer(frame.buffer);
  if (!buffer) return @[];
  int rotation = 0;
  switch (frame.orientation) {
    case UIImageOrientationRight:
      rotation = 90;
      break;
    case UIImageOrientationDown:
      rotation = 180;
      break;
    case UIImageOrientationLeft:
      rotation = 270;
      break;
    default:
      break;
  }
  return [_reader trackPixelBuffer:buffer rotation:rotation];
}

VISION_EXPORT_FRAME_PROCESSOR(ZxingFrameProcessorPlugin, scanZxing)

@end
