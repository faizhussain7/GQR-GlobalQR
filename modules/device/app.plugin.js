/* global __dirname */
const fs = require('fs')
const path = require('path')
const { IOSConfig, withAndroidManifest, withDangerousMod, withInfoPlist, withXcodeProject } = require('expo/config-plugins')

const STATIC = [
  { id: 'scan_torch', key: 'torch', action: 'torch', icon: 'torch', symbol: 'flashlight.on.fill', title: 'Torch scan' },
  { id: 'scan_photo', key: 'photo', action: 'photo', icon: 'photo', symbol: 'photo', title: 'Scan photo' },
  { id: 'my_code', key: 'code', action: 'my-code', icon: 'code', symbol: 'qrcode', title: 'My code' },
  { id: 'create', key: 'create', action: 'create', icon: 'create', symbol: 'plus.square', title: 'Create code' },
  { id: 'history', key: 'history', action: 'history', icon: 'history', symbol: 'clock', title: 'History' },
]
const INTENTS = 'GlobalQRIntents.swift'
const META = 'android.app.shortcuts'

const url = (action) => `globalqr://shortcut?action=${action}`

const shortcutsXml = (pkg) =>
  `<?xml version="1.0" encoding="utf-8"?>
<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">
${STATIC.map(
  (s) => `  <shortcut
    android:shortcutId="${s.id}"
    android:enabled="true"
    android:icon="@drawable/ic_shortcut_${s.icon}"
    android:shortcutShortLabel="@string/globalqr_${s.key}"
    android:shortcutLongLabel="@string/globalqr_${s.key}_long">
    <intent
      android:action="android.intent.action.VIEW"
      android:targetPackage="${pkg}"
      android:targetClass="${pkg}.MainActivity"
      android:data="${url(s.action)}" />
  </shortcut>`
).join('\n')}
</shortcuts>
`

const isLauncher = (activity) =>
  activity['intent-filter']?.some((filter) =>
    filter.category?.some((c) => c.$['android:name'] === 'android.intent.category.LAUNCHER')
  )

// List this plugin before expo-alternate-app-icons: mods run in reverse order, and the
// icon aliases have to exist before the shortcuts can be attached to them.
const withAndroidShortcuts = (config) => {
  config = withDangerousMod(config, [
    'android',
    (mod) => {
      const dir = path.join(mod.modRequest.platformProjectRoot, 'app/src/main/res/xml')
      fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(path.join(dir, 'globalqr_shortcuts.xml'), shortcutsXml(mod.android.package))
      return mod
    },
  ])
  return withAndroidManifest(config, (mod) => {
    const application = mod.modResults.manifest.application[0]
    const launchers = [...(application.activity ?? []), ...(application['activity-alias'] ?? [])].filter(isLauncher)
    if (!launchers.length) throw new Error('shortcuts: no launcher activity found in AndroidManifest.xml')
    for (const activity of launchers) {
      activity['meta-data'] = [
        ...(activity['meta-data'] ?? []).filter((m) => m.$['android:name'] !== META),
        { $: { 'android:name': META, 'android:resource': '@xml/globalqr_shortcuts' } },
      ]
    }
    return mod
  })
}

const withIosShortcuts = (config) => {
  // iOS shows at most four.
  config = withInfoPlist(config, (mod) => {
    mod.modResults.UIApplicationShortcutItems = STATIC.slice(0, 4).map((s) => ({
      UIApplicationShortcutItemType: s.id,
      UIApplicationShortcutItemTitle: s.title,
      UIApplicationShortcutItemIconSymbolName: s.symbol,
      UIApplicationShortcutItemUserInfo: { url: url(s.action) },
    }))
    return mod
  })
  config = withDangerousMod(config, [
    'ios',
    (mod) => {
      const { platformProjectRoot, projectName } = mod.modRequest
      fs.copyFileSync(path.join(__dirname, 'app-intents', INTENTS), path.join(platformProjectRoot, projectName, INTENTS))
      return mod
    },
  ])
  return withXcodeProject(config, (mod) => {
    const { projectName } = mod.modRequest
    const filepath = `${projectName}/${INTENTS}`
    if (!mod.modResults.hasFile(filepath)) {
      IOSConfig.XcodeUtils.addBuildSourceFileToGroup({ filepath, groupName: projectName, project: mod.modResults })
    }
    return mod
  })
}

module.exports = (config) => withIosShortcuts(withAndroidShortcuts(config))
