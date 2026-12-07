#include "ImageProcessorModule.h"
#include <jsi/jsi.h>
#include <vector>
#include <cstdint>

using namespace facebook::react;

ImageProcessorModule::ImageProcessorModule(std::shared_ptr<CallInvoker> jsInvoker)
    : TurboModule("ImageProcessorModule", jsInvoker) {
    opencvProcessor_ = nullptr;
}

std::string ImageProcessorModule::getName() {
    return "ImageProcessorModule";
}

void ImageProcessorModule::initialize() {
}

std::map<std::string, TurboMethod> ImageProcessorModule::getMethods() {
    return {
        {"enhanceQR", {
            [this](jsi::Runtime& runtime, TurboModule& turboModule,
                   const jsi::Value* args, size_t count) -> jsi::Value {
                if (count < 4) {
                    throw std::runtime_error("enhanceQR requires 4 arguments: imageData, width, height, format");
                }

                auto buffer = args[0].asObject(runtime).asArrayBuffer(runtime);
                auto data = buffer.data(runtime);
                std::vector<uint8_t> imageData(data, data + buffer.size(runtime));

                int width = args[1].asNumber();
                int height = args[2].asNumber();
                int format = args[3].asNumber();

                std::vector<uint8_t> result = enhanceQR(imageData, width, height, format);

                auto resultBuffer = jsi::ArrayBuffer::create(runtime, result.size());
                std::memcpy(resultBuffer.data(runtime), result.data(), result.size());

                return resultBuffer;
            },
            TurboMethodDescriptor::Flags::None
        }},
        {"convertToGrayscale", {
            [this](jsi::Runtime& runtime, TurboModule& turboModule,
                   const jsi::Value* args, size_t count) -> jsi::Value {
                if (count < 4) {
                    throw std::runtime_error("convertToGrayscale requires 4 arguments");
                }

                auto buffer = args[0].asObject(runtime).asArrayBuffer(runtime);
                auto data = buffer.data(runtime);
                std::vector<uint8_t> imageData(data, data + buffer.size(runtime));

                int width = args[1].asNumber();
                int height = args[2].asNumber();
                int format = args[3].asNumber();

                std::vector<uint8_t> result = convertToGrayscale(imageData, width, height, format);

                auto resultBuffer = jsi::ArrayBuffer::create(runtime, result.size());
                std::memcpy(resultBuffer.data(runtime), result.data(), result.size());

                return resultBuffer;
            },
            TurboMethodDescriptor::Flags::None
        }},
        {"applyThreshold", {
            [this](jsi::Runtime& runtime, TurboModule& turboModule,
                   const jsi::Value* args, size_t count) -> jsi::Value {
                if (count < 5) {
                    throw std::runtime_error("applyThreshold requires 5 arguments");
                }

                auto buffer = args[0].asObject(runtime).asArrayBuffer(runtime);
                auto data = buffer.data(runtime);
                std::vector<uint8_t> imageData(data, data + buffer.size(runtime));

                int width = args[1].asNumber();
                int height = args[2].asNumber();
                int format = args[3].asNumber();
                uint8_t threshold = static_cast<uint8_t>(args[4].asNumber());

                std::vector<uint8_t> result = applyThreshold(imageData, width, height, format, threshold);

                auto resultBuffer = jsi::ArrayBuffer::create(runtime, result.size());
                std::memcpy(resultBuffer.data(runtime), result.data(), result.size());

                return resultBuffer;
            },
            TurboMethodDescriptor::Flags::None
        }}
    };
}

std::vector<uint8_t> ImageProcessorModule::processImage(
    const std::vector<uint8_t>& imageData, int width, int height, int format) {
    return imageData;
}

std::vector<uint8_t> ImageProcessorModule::enhanceQR(
    const std::vector<uint8_t>& imageData, int width, int height, int format) {
    return imageData;
}

std::vector<uint8_t> ImageProcessorModule::convertToGrayscale(
    const std::vector<uint8_t>& imageData, int width, int height, int format) {
    std::vector<uint8_t> grayscale(width * height);

    if (format == 0) {
        for (int i = 0; i < width * height; i++) {
            uint8_t r = imageData[i * 4];
            uint8_t g = imageData[i * 4 + 1];
            uint8_t b = imageData[i * 4 + 2];
            grayscale[i] = static_cast<uint8_t>(0.299 * r + 0.587 * g + 0.114 * b);
        }
    } else if (format == 1) {
        for (int i = 0; i < width * height; i++) {
            uint8_t r = imageData[i * 3];
            uint8_t g = imageData[i * 3 + 1];
            uint8_t b = imageData[i * 3 + 2];
            grayscale[i] = static_cast<uint8_t>(0.299 * r + 0.587 * g + 0.114 * b);
        }
    } else {
        return imageData;
    }

    return grayscale;
}

std::vector<uint8_t> ImageProcessorModule::applyThreshold(
    const std::vector<uint8_t>& imageData, int width, int height, int format, uint8_t threshold) {
    std::vector<uint8_t> result = imageData;

    if (format == 2) {
        for (size_t i = 0; i < result.size(); i++) {
            result[i] = (result[i] > threshold) ? 255 : 0;
        }
    }

    return result;
}

extern "C" __attribute__((visibility ("default"))) 
TurboModule ImageProcessorModule_init(jsi::Runtime& runtime,
                                     std::shared_ptr<CallInvoker> jsInvoker) {
    return std::make_shared<ImageProcessorModule>(jsInvoker);
}
