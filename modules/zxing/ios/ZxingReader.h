#import <CoreGraphics/CoreGraphics.h>
#import <CoreVideo/CoreVideo.h>
#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

@interface ZxingReader : NSObject
- (instancetype)initWithThorough:(BOOL)thorough;
- (NSArray<NSDictionary<NSString*, NSString*>*>*)readImage:(CGImageRef)image NS_SWIFT_NAME(read(image:));
- (NSArray<NSDictionary<NSString*, NSString*>*>*)readPixelBuffer:(CVPixelBufferRef)buffer;
@end

NS_ASSUME_NONNULL_END
