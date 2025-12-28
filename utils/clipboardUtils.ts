/**
 * Clipboard utility that works across all platforms
 * Falls back gracefully if native clipboard is not available
 */

let clipboardModule: any = null;

// Try to load expo-clipboard if available
try {
  clipboardModule = require("expo-clipboard");
} catch (error) {
  console.warn(
    "expo-clipboard not available, clipboard functionality disabled"
  );
}

export const setString = async (text: string): Promise<boolean> => {
  try {
    if (clipboardModule && clipboardModule.setStringAsync) {
      await clipboardModule.setStringAsync(text);
      return true;
    } else if (clipboardModule && clipboardModule.default?.setStringAsync) {
      await clipboardModule.default.setStringAsync(text);
      return true;
    }
    console.warn("Clipboard not available");
    return false;
  } catch (error) {
    console.error("Failed to copy to clipboard:", error);
    return false;
  }
};

export const getString = async (): Promise<string> => {
  try {
    if (clipboardModule && clipboardModule.getStringAsync) {
      return await clipboardModule.getStringAsync();
    } else if (clipboardModule && clipboardModule.default?.getStringAsync) {
      return await clipboardModule.default.getStringAsync();
    }
    return "";
  } catch (error) {
    console.error("Failed to get clipboard content:", error);
    return "";
  }
};
