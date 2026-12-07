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
  return buffer ? [_reader readPixelBuffer:buffer] : @[];
}

VISION_EXPORT_FRAME_PROCESSOR(ZxingFrameProcessorPlugin, scanZxing)

@end
