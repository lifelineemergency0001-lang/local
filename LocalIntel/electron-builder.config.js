module.exports = {
  appId: 'com.aiassistant.documentprocessor',
  productName: 'AI Document Assistant',
  directories: {
    output: 'dist-electron'
  },
  files: [
    'dist/**/*',
    'main.js',
    'preload.js',
    'node_modules/**/*'
  ],
  extraResources: [
    {
      from: 'assets',
      to: 'assets'
    }
  ],
  win: {
    target: [
      {
        target: 'nsis',
        arch: ['x64']
      }
    ],
    icon: 'assets/icon.ico',
    publisherName: 'AI Document Assistant',
    verifyUpdateCodeSignature: false
  },
  nsis: {
    oneClick: false,
    allowToChangeInstallationDirectory: true,
    createDesktopShortcut: true,
    createStartMenuShortcut: true,
    shortcutName: 'AI Document Assistant'
  },
  mac: {
    target: 'dmg',
    icon: 'assets/icon.icns',
    category: 'public.app-category.productivity'
  },
  linux: {
    target: 'AppImage',
    icon: 'assets/icon.png',
    category: 'Office'
  },
  compression: 'normal',
  artifactName: '${productName}-${version}-${os}-${arch}.${ext}',
  publish: null
};
