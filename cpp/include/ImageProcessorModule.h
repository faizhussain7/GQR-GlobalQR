#pragma once

#include <jsi/jsi.h>
#include <ReactCommon/TurboModule.h>
#include <vector>
#include <string>

using namespace facebook::react;

class ImageProcessorModule : public TurboModule {
public:
    ImageProcessorModule(std::shared_ptr<CallInvoker> jsInvoker);

    std::string getName() override;
    void initialize() override;
    std::map<std::string, TurboMethod> getMethods() override;

    std::vector<uint8_t> processImage(const std::vector<uint8_t>& imageData, 
                                      int width, int height, int format);
    std::vector<uint8_t> enhanceQR(const std::vector<uint8_t>& imageData,
                                   int width, int height, int format);
    std::vector<uint8_t> convertToGrayscale(const std::vector<uint8_t>& imageData,
                                           int width, int height, int format);
    std::vector<uint8_t> applyThreshold(const std::vector<uint8_t>& imageData,
                                        int width, int height, int format, 
                                        uint8_t threshold);

private:
    void* opencvProcessor_;
};
