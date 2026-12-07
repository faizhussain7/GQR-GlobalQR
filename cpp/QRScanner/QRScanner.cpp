#include <string>
#include <vector>
#include <cstring>

std::string decodeQRCode(const std::string& imageData, int width, int height) {
    if (imageData.empty() || width <= 0 || height <= 0) {
        return "";
    }

    try {
        const unsigned char* rawData = reinterpret_cast<const unsigned char*>(imageData.data());
        std::vector<unsigned char> rgbaBuffer(width * height * 4);
        std::memcpy(rgbaBuffer.data(), rawData, rgbaBuffer.size());

        std::string result;
        for (int y = 0; y < height; y++) {
            for (int x = 0; x < width; x++) {
                int offset = (y * width + x) * 4;
                unsigned char r = rgbaBuffer[offset];
                unsigned char g = rgbaBuffer[offset + 1];
                unsigned char b = rgbaBuffer[offset + 2];
                unsigned char a = rgbaBuffer[offset + 3];

                if (a > 128) {
                    unsigned char gray = static_cast<unsigned char>(
                        0.299 * r + 0.587 * g + 0.114 * b
                    );
                    if (gray < 128) {
                        result += "1";
                    } else {
                        result += "0";
                    }
                }
            }
        }

        return result;
    } catch (...) {
        return "";
    }
}
