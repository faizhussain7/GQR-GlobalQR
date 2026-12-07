#include "QRScannerModule.h"
#include "QRScanner.cpp"
#include <jsi/jsi.h>
#include <vector>
#include <string>

using namespace facebook::react;

QRScannerModule::QRScannerModule(std::shared_ptr<CallInvoker> jsInvoker)
    : TurboModule("QRScannerModule", jsInvoker) {
    zxingDecoder_ = nullptr;
}

std::string QRScannerModule::getName() {
    return "QRScannerModule";
}

void QRScannerModule::initialize() {
}

std::map<std::string, TurboMethod> QRScannerModule::getMethods() {
    return {
        {"scanQRFromImage", {
            [this](jsi::Runtime& runtime, TurboModule& turboModule, 
                   const jsi::Value* args, size_t count) -> jsi::Value {
                if (count < 3) {
                    throw std::runtime_error("scanQRFromImage requires 3 arguments: imageData, width, height");
                }

                std::string imageData = args[0].asString(runtime).utf8(runtime);
                int width = args[1].asNumber();
                int height = args[2].asNumber();

                std::string result = scanQRFromImage(imageData, width, height);
                return jsi::String::createFromUtf8(runtime, result);
            },
            TurboMethodDescriptor::Flags::None
        }},
        {"scanQRFromBuffer", {
            [this](jsi::Runtime& runtime, TurboModule& turboModule,
                   const jsi::Value* args, size_t count) -> jsi::Value {
                if (count < 3) {
                    throw std::runtime_error("scanQRFromBuffer requires 3 arguments: buffer, width, height");
                }

                std::string buffer = args[0].asString(runtime).utf8(runtime);
                int width = args[1].asNumber();
                int height = args[2].asNumber();

                std::string result = scanQRFromBuffer(buffer, width, height);
                return jsi::String::createFromUtf8(runtime, result);
            },
            TurboMethodDescriptor::Flags::None
        }}
    };
}

std::string QRScannerModule::scanQRFromImage(const std::string& imageData, int width, int height) {
    return decodeQRCode(imageData, width, height);
}

std::string QRScannerModule::scanQRFromBuffer(const std::string& buffer, int width, int height) {
    return decodeQRCode(buffer, width, height);
}

extern "C" __attribute__((visibility ("default"))) 
TurboModule QRScannerModule_init(jsi::Runtime& runtime, 
                                  std::shared_ptr<CallInvoker> jsInvoker) {
    return std::make_shared<QRScannerModule>(jsInvoker);
}
