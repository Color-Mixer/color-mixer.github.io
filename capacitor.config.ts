import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.chroma.mixer',
  appName: 'Color Mixer',
  webDir: 'dist',
  bundledWebRuntime: false,
  android: {
    backgroundColor: '#f3f0e8',
  },
};

export default config;
