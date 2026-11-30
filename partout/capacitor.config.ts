import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'app.partout.mobile',
  appName: 'PARTOUT',
  webDir: 'dist',
  backgroundColor: '#000000',
  android: {
    // Never allow cleartext HTTP in the packaged app.
    allowMixedContent: false,
  },
}

export default config
