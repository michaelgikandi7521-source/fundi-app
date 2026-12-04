import type { CapacitorConfig } from "@capacitor/cli";

// The Android app wraps the built web app (dist/). Change appId before the
// first Google Play upload — it can't be changed after that.
const config: CapacitorConfig = {
  appId: "ke.fundi.app",
  appName: "Fundi",
  webDir: "dist",
  android: {
    // WhatsApp and website links open outside the app.
    allowMixedContent: false,
  },
};

export default config;
