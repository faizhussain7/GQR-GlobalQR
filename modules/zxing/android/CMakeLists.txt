cmake_minimum_required(VERSION 3.22.1)
project(gqrtracker CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_library(gqrtracker SHARED
  ../cpp/CodeTracker.cpp
  src/main/cpp/tracker_jni.cpp)

target_include_directories(gqrtracker PRIVATE ../cpp)
target_link_options(gqrtracker PRIVATE -Wl,-z,max-page-size=16384)
