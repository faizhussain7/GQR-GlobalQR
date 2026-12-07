Pod::Spec.new do |s|
  s.name           = 'Zxing'
  s.version        = '1.0.0'
  s.summary        = 'zxing-cpp barcode reading for GlobalQR'
  s.description    = 'Reads barcodes from images and VisionCamera frames with zxing-cpp'
  s.author         = ''
  s.homepage       = 'https://github.com/zxing-cpp/zxing-cpp'
  s.platforms      = { :ios => '16.4' }
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.dependency 'VisionCamera'
  s.dependency 'zxing-cpp'

  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
  s.source_files = '**/*.{h,m,mm,swift}'
  s.public_header_files = 'ZxingReader.h'
end
