cmake_minimum_required(VERSION 3.10)

project(GQRNativeModules)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

include_directories(${CMAKE_CURRENT_SOURCE_DIR}/include)

find_package(ReactNative REQUIRED)
find_package(jsi REQUIRED)

add_library(qr_scanner_module SHARED
    QRScanner/QRScannerModule.cpp
    QRScanner/QRScanner.cpp
)

target_link_libraries(qr_scanner_module PRIVATE jsi react_native)

add_library(image_processor_module SHARED
    ImageProcessor/ImageProcessorModule.cpp
)

target_link_libraries(image_processor_module PRIVATE jsi react_native)

install(TARGETS qr_scanner_module image_processor_module
    LIBRARY DESTINATION lib
    ARCHIVE DESTINATION lib
)
