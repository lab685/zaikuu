import * as AuthSession from "expo-auth-session";
import * as Crypto from "expo-crypto";
import { Platform } from "react-native";

// Google OAuth configuration
const GOOGLE_CLIENT_ID_IOS = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_IOS || "";
const GOOGLE_CLIENT_ID_ANDROID =
  process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_ANDROID || "";
const GOOGLE_CLIENT_ID_WEB = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_WEB || "";

// Get the appropriate client ID based on platform
const getGoogleClientId = () => {
  if (Platform.OS === "ios") {
    return GOOGLE_CLIENT_ID_IOS;
  } else if (Platform.OS === "android") {
    return GOOGLE_CLIENT_ID_ANDROID;
  } else {
    return GOOGLE_CLIENT_ID_WEB;
  }
};

export interface GoogleAuthResult {
  success: boolean;
  idToken?: string;
  accessToken?: string;
  user?: {
    id: string;
    email: string;
    name: string;
    picture?: string;
    given_name?: string;
    family_name?: string;
  };
  error?: string;
}

export class GoogleAuthService {
  private static getRedirectUri() {
    return AuthSession.makeRedirectUri({
      scheme: "com.zaikuu.app",
      path: "auth",
    });
  }

  static async signInWithGoogle(): Promise<GoogleAuthResult> {
    try {
      // Create a request
      const request = new AuthSession.AuthRequest({
        clientId: getGoogleClientId(),
        scopes: ["openid", "profile", "email"],
        responseType: AuthSession.ResponseType.IdToken,
        redirectUri: this.getRedirectUri(),
        extraParams: {
          nonce: await Crypto.digestStringAsync(
            Crypto.CryptoDigestAlgorithm.SHA256,
            Math.random().toString(),
            { encoding: Crypto.CryptoEncoding.HEX }
          ),
        },
      });

      // Prompt the user to authenticate
      const result = await request.promptAsync({
        authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth",
      });

      if (result.type === "success") {
        const { id_token, access_token } = result.params;

        if (id_token) {
          // Decode the ID token to get user info
          const userInfo = this.decodeIdToken(id_token);

          return {
            success: true,
            idToken: id_token,
            accessToken: access_token,
            user: userInfo,
          };
        } else {
          return {
            success: false,
            error: "No ID token received from Google",
          };
        }
      } else if (result.type === "cancel") {
        return {
          success: false,
          error: "User cancelled the authentication",
        };
      } else {
        return {
          success: false,
          error: "Authentication failed",
        };
      }
    } catch (error) {
      console.error("Google Auth Error:", error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  }

  private static decodeIdToken(idToken: string) {
    try {
      // Split the token and decode the payload
      const parts = idToken.split(".");
      if (parts.length !== 3) {
        throw new Error("Invalid ID token format");
      }

      // Decode the payload (base64url)
      const payload = parts[1];
      const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
      const userInfo = JSON.parse(decoded);

      return {
        id: userInfo.sub,
        email: userInfo.email,
        name: userInfo.name,
        picture: userInfo.picture,
        given_name: userInfo.given_name,
        family_name: userInfo.family_name,
      };
    } catch (error) {
      console.error("Error decoding ID token:", error);
      throw new Error("Failed to decode user information");
    }
  }
}
