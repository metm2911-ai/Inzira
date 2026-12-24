/* Inzira - advertising configuration (web AdSense).
 * Android AdMob App ID and ad unit IDs live in native Android resources:
 *   Inzira-Android-App/android/app/src/main/AndroidManifest.xml (App ID)
 *   Inzira-Android-App/android/app/src/main/res/values/admob.xml (units)
 *
 * Web ads stay OFF until enabled AND both the AdSense publisher ID and at
 * least one screen slot ID are filled in below. Ads only render for the free
 * tier on the configured screens, never offline, never on exam/payment/Irembo
 * screens. Google's consent management (CMP) must be configured in AdSense
 * before enabling this in production.
 */
window.INZIRA_ADS_CONFIG = {
  // Server endpoint that verifies AdMob SSV and releases the one unlocked mock.
  rewardApiBase: "https://menyamategeko.vercel.app",
  web: {
    enabled: false,
    client: "ca-pub-6633388352218563", // owner AdSense publisher ID (pub-6633388352218563)
    slots: {
      home: "4429037730",   // Inzira - Home (responsive Display)
      result: "9727622565" // Inzira - Results (responsive Display)
    }
  },
  android: {
    rewarded: true,
    bannerScreens: ["home", "mocks", "stats", "result"]
  }
};
