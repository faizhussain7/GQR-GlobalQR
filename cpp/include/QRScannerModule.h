#pragma once

#include <jsi/jsi.h>
#include <ReactCommon/TurboModule.h>
#include <string>
#include <memory>

using namespace facebook::react;

class QRScannerModule : public TurboModule {
public:
    QRScannerModule(std::shared_ptr<CallInvoker> jsInvoker);

    std::string getName() override;
    void initialize() override;
    std::map<std::string, TurboMethod> getMethods() override;

    std::string scanQRFromImage(const std::string& imageData, int width, int height);
    std::string scanQRFromBuffer(const std::string& buffer, int width, int height);

private:
    void* zxingDecoder_;
};
