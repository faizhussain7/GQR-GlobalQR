#include <jni.h>

#include <string>
#include <vector>

#include "CodeTracker.hpp"

namespace {

std::string pack(JNIEnv* env, jstring value) {
  const jsize length = env->GetStringLength(value);
  std::u16string chars(static_cast<size_t>(length), u'\0');
  env->GetStringRegion(value, 0, length, reinterpret_cast<jchar*>(chars.data()));
  return std::string(reinterpret_cast<const char*>(chars.data()), chars.size() * sizeof(char16_t));
}

jstring unpack(JNIEnv* env, const std::string& value) {
  std::u16string chars(value.size() / sizeof(char16_t), u'\0');
  value.copy(reinterpret_cast<char*>(chars.data()), value.size());
  return env->NewString(reinterpret_cast<const jchar*>(chars.data()), static_cast<jsize>(chars.size()));
}

}

extern "C" JNIEXPORT jlong JNICALL Java_expo_modules_zxing_CodeTracker_create(JNIEnv*, jobject) {
  return reinterpret_cast<jlong>(new gqr::CodeTracker());
}

extern "C" JNIEXPORT void JNICALL Java_expo_modules_zxing_CodeTracker_destroy(JNIEnv*, jobject, jlong handle) {
  delete reinterpret_cast<gqr::CodeTracker*>(handle);
}

extern "C" JNIEXPORT jobjectArray JNICALL Java_expo_modules_zxing_CodeTracker_update(
    JNIEnv* env, jobject, jlong handle, jobjectArray texts, jobjectArray formats, jfloatArray points, jfloat width,
    jfloat height, jlong now) {
  const jsize count = env->GetArrayLength(texts);
  std::vector<jfloat> values(static_cast<size_t>(env->GetArrayLength(points)));
  env->GetFloatArrayRegion(points, 0, static_cast<jsize>(values.size()), values.data());

  std::vector<gqr::Detection> detections;
  for (jsize i = 0; i < count; i++) {
    auto text = static_cast<jstring>(env->GetObjectArrayElement(texts, i));
    auto format = static_cast<jstring>(env->GetObjectArrayElement(formats, i));
    gqr::Detection detection{pack(env, text), pack(env, format), {}};
    for (int corner = 0; corner < 4; corner++) {
      detection.corners[corner] = {values[i * 8 + corner * 2], values[i * 8 + corner * 2 + 1]};
    }
    detections.push_back(detection);
    env->DeleteLocalRef(text);
    env->DeleteLocalRef(format);
  }

  const auto tracks = reinterpret_cast<gqr::CodeTracker*>(handle)->update(
      detections, gqr::Frame{.width = width, .height = height}, gqr::Millis{now});

  jclass entry = env->FindClass("expo/modules/zxing/TrackedCode");
  jmethodID build = env->GetMethodID(entry, "<init>", "(ILjava/lang/String;Ljava/lang/String;Z[F)V");
  jobjectArray result = env->NewObjectArray(static_cast<jsize>(tracks.size()), entry, nullptr);
  for (size_t i = 0; i < tracks.size(); i++) {
    const auto& track = tracks[i];
    jfloat flat[8];
    for (int corner = 0; corner < 4; corner++) {
      flat[corner * 2] = track.corners[corner].x;
      flat[corner * 2 + 1] = track.corners[corner].y;
    }
    jfloatArray corners = env->NewFloatArray(8);
    env->SetFloatArrayRegion(corners, 0, 8, flat);
    jstring text = unpack(env, track.key);
    jstring format = unpack(env, track.format);
    jobject item = env->NewObject(entry, build, track.id, text, format, static_cast<jboolean>(track.seen), corners);
    env->SetObjectArrayElement(result, static_cast<jsize>(i), item);
    env->DeleteLocalRef(item);
    env->DeleteLocalRef(format);
    env->DeleteLocalRef(text);
    env->DeleteLocalRef(corners);
  }
  return result;
}
