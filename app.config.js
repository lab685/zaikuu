const fs = require("fs");
const path = require("path");

module.exports = ({ config }) => {
  // Determine google-services.json location (EAS Secret, root file, or android/app)
  let googleServicesFile = process.env.GOOGLE_SERVICES_JSON;
  if (!googleServicesFile) {
    if (fs.existsSync(path.resolve(__dirname, "google-services.json"))) {
      googleServicesFile = "./google-services.json";
    } else if (
      fs.existsSync(path.resolve(__dirname, "android/app/google-services.json"))
    ) {
      googleServicesFile = "./android/app/google-services.json";
    }
  }

  const baseConfig = {
    ...config,
    name: "ZaiKuu",
    slug: "zaikuu",
    version: "1.0.4",
    // No orientation lock: Play flags resizability/orientation restrictions for large-screen devices (Android 16 ignores them anyway)
    icon: "./assets/images/icon.png",
    scheme: "com.zaikuu.app",
    userInterfaceStyle: "automatic",
    newArchEnabled: true,
    splash: {
      image: "./assets/images/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#f9f6f1",
    },
    // ---- EAS UPDATE CONFIGURATION START ----
    updates: {
      url: "https://u.expo.dev/13faa404-2c78-46b0-aaae-6f413402443c",
    },
    runtimeVersion: {
      policy: "appVersion",
    },
    // ---- EAS UPDATE CONFIGURATION END ----
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.deepanshu-pargain.zaikuu",
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/images/adaptive-icon.png",
        backgroundColor: "#f9f6f1",
      },
      package: "com.deepanshu_pargain.zaikuu",
      googleServicesFile,
    },
    web: {
      bundler: "metro",
      output: "static",
      favicon: "./assets/images/favicon.png",
    },
    plugins: [
      "expo-router",
      "expo-web-browser",
      "expo-font",
      "expo-notifications",
      "expo-image",
      "expo-status-bar",
      [
        "expo-splash-screen",
        {
          image: "./assets/images/splash-icon.png",
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: "#f9f6f1",
        },
      ],
      require("./plugins/withCropTheme"),
      "@react-native-community/datetimepicker",
      [
        "expo-build-properties",
        {
          android: {
            // R8 minification/obfuscation for release builds (Play Store DEX optimization requirement)
            enableMinifyInReleaseBuilds: true,
          },
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
    },
    extra: {
      ...config.extra,
      router: {},
      eas: {
        projectId: "13faa404-2c78-46b0-aaae-6f413402443c",
      },
    },
  };

  return baseConfig;
};
