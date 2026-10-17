import type { CapacitorConfig } from "@capacitor/cli";

/**
 * The TrioPay Android app: the website itself, opened full-screen. On a phone
 * the site shows its mobile flow (splash → sign in → 2FA → dashboard; see
 * src/components/app/MobileSplash.tsx), so the app needs no code of its own.
 *
 * The site is server-rendered, so the app loads it from a running server
 * rather than bundling files. Set CAP_SERVER_URL to the deployed site before
 * `npm run android:apk`; the default is this PC's `npm run dev` (port 8080) on the Wi-Fi.
 */
const serverUrl = process.env["CAP_SERVER_URL"] ?? "http://192.168.0.100:8080";

const config: CapacitorConfig = {
  appId: "com.triopay.app",
  appName: "TrioPay",
  // Only shown if the server can't be reached.
  webDir: "android-www",
  server: {
    url: serverUrl,
    cleartext: serverUrl.startsWith("http://"),
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 0,
      backgroundColor: "#011b33",
      showSpinner: false,
    },
  },
};

export default config;
