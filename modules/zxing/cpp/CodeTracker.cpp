#include "CodeTracker.hpp"

#include <algorithm>
#include <cmath>
#include <numeric>
#include <ranges>

namespace gqr {
namespace {

using namespace std::chrono_literals;

constexpr Millis kHold = 400ms;
constexpr float kCalmest = 0.35f;
constexpr float kQuickness = 8.0f;

constexpr Point upright(Point p, const Frame& frame) noexcept {
  const float x = p.x / frame.width;
  const float y = p.y / frame.height;
  switch (frame.rotation) {
    case 90:
      return {1 - y, x};
    case 180:
      return {1 - x, 1 - y};
    case 270:
      return {y, 1 - x};
    default:
      return {x, y};
  }
}

constexpr Point centre(const Corners& corners) noexcept {
  return std::accumulate(corners.begin(), corners.end(), Point{},
                         [](Point sum, Point p) { return Point{sum.x + p.x / 4, sum.y + p.y / 4}; });
}

float distance(const Corners& a, const Corners& b) noexcept {
  const Point from = centre(a);
  const Point to = centre(b);
  return std::hypot(to.x - from.x, to.y - from.y);
}

void settle(Corners& shown, const Corners& target) noexcept {
  const float weight = std::clamp(distance(shown, target) * kQuickness, kCalmest, 1.0f);
  for (std::size_t i = 0; i < shown.size(); ++i) {
    shown[i].x = std::lerp(shown[i].x, target[i].x, weight);
    shown[i].y = std::lerp(shown[i].y, target[i].y, weight);
  }
}

}

float Frame::uprightAspect() const noexcept {
  if (width <= 0 || height <= 0) return 1;
  return rotation % 180 == 0 ? width / height : height / width;
}

std::span<const Track> CodeTracker::update(std::span<const Detection> detections, const Frame& frame, Millis now) {
  if (frame.width <= 0 || frame.height <= 0) return tracks_;
  for (auto& track : tracks_) track.seen = false;

  for (const auto& detection : detections) {
    Corners corners;
    std::ranges::transform(detection.corners, corners.begin(), [&](Point p) { return upright(p, frame); });

    auto candidates = tracks_ | std::views::filter([&](const Track& t) { return !t.seen && t.key == detection.key; });
    const auto match = std::ranges::min_element(candidates, {}, [&](const Track& t) { return distance(t.corners, corners); });

    if (match == candidates.end()) {
      tracks_.push_back({.id = nextId_++,
                         .key = detection.key,
                         .format = detection.format,
                         .corners = corners,
                         .seen = true,
                         .lastSeen = now});
      continue;
    }

    settle(match->corners, corners);
    match->seen = true;
    match->lastSeen = now;
  }

  std::erase_if(tracks_, [now](const Track& track) { return now - track.lastSeen > kHold; });
  return tracks_;
}

}
