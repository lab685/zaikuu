import AsyncStorage from '@react-native-async-storage/async-storage';

export const setItemWithExpiry = async (
  key: string,
  value: unknown,
  expiryInMinutes: number,
) => {
  try {
    const now = new Date().getTime();
    const expiry = now + expiryInMinutes * 60 * 1000; // Convert minutes to milliseconds
    const item = JSON.stringify({value, expiry});
    await AsyncStorage.setItem(key, item);
  } catch (error) {
    console.error('Error setting item with expiry:', error);
  }
};

export const getItemWithExpiry = async (key: string) => {
  try {
    const item = await AsyncStorage.getItem(key);
    if (!item) return null;

    const {value, expiry} = JSON.parse(item);
    const now = new Date().getTime();

    if (now > expiry) {
      await AsyncStorage.removeItem(key); // Remove expired item
      return null;
    }

    return value;
  } catch (error) {
    console.error('Error getting item with expiry:', error);
    return null;
  }
};
