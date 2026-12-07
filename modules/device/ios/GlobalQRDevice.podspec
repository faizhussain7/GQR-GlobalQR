Pod::Spec.new do |s|
  s.name           = 'GlobalQRDevice'
  s.version        = '1.0.0'
  s.summary        = 'Device actions for GlobalQR'
  s.description    = 'Opens payment apps, joins Wi-Fi and adds contacts and calendar events'
  s.author         = ''
  s.homepage       = 'https://github.com/faizhussain7/GQR-GlobalQR'
  s.platforms      = { :ios => '16.4' }
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.frameworks = 'Contacts', 'ContactsUI', 'EventKit', 'EventKitUI', 'NetworkExtension'

  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
  s.source_files = '**/*.swift'
end
