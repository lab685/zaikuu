const { withAndroidManifest, AndroidConfig } = require("@expo/config-plugins");

const CROP_ACTIVITY = "expo.modules.imagepicker.ExpoCropImageActivity";
const DAY_NIGHT_THEME = "@style/Theme.AppCompat.DayNight";

module.exports = (config) =>
  withAndroidManifest(config, (modConfig) => {
    const manifest = modConfig.modResults;
    const application =
      AndroidConfig.Manifest.getMainApplicationOrThrow(manifest);
    AndroidConfig.Manifest.ensureToolsAvailable(manifest);
    application.activity ??= [];
    const cropActivity = application.activity.find(
      (activity) => activity.$["android:name"] === CROP_ACTIVITY
    );
    if (cropActivity) {
      cropActivity.$["android:theme"] = DAY_NIGHT_THEME;
      cropActivity.$["tools:replace"] = "android:theme";
    } else {
      application.activity.push({
        $: {
          "android:name": CROP_ACTIVITY,
          "android:theme": DAY_NIGHT_THEME,
          "tools:replace": "android:theme",
        },
      });
    }
    return modConfig;
  });
