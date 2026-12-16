#pragma once

#include <array>
#include <chrono>
#include <span>
#include <string>
#include <vector>

namespace gqr {

struct Point {
  float x{};
  float y{};
};

using Corners = std::array<Point, 4>;
using Millis = std::chrono::milliseconds;

struct Frame {
  float width{};
  float height{};
  int rotation{};

  [[nodiscard]] float uprightAspect() const noexcept;
};

struct Detection {
  std::string key;
  std::string format;
  Corners corners{};
};

struct Track {
  int id{};
  std::string key;
  std::string format;
  Corners corners{};
  bool seen{};
  Millis lastSeen{};
};

class CodeTracker {
 public:
  [[nodiscard]] std::span<const Track> update(std::span<const Detection> detections, const Frame& frame, Millis now);

 private:
  std::vector<Track> tracks_;
  int nextId_ = 1;
};

}
