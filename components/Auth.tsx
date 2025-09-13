// import { supabase } from "@/utils/supabase";
// import {
//   GoogleSignin,
//   GoogleSigninButton,
//   statusCodes,
// } from "@react-native-google-signin/google-signin";
// import { useState } from "react";

export function GoogleAuth() {
  //   const [isSigninInProgress, setIsSigninInProgress] = useState<boolean>(false);
  //   GoogleSignin.configure({
  //     webClientId: process.env.EXPO_PUBLIC_WEBCLIENTID, // client ID of type WEB for your server. Required to get the `idToken` on the user object, and for offline access.
  //     scopes: ["https://www.googleapis.com/auth/drive.readonly"], // what API you want to access on behalf of the user, default is email and profile
  //   });
  //   const signIn = async () => {
  //     setIsSigninInProgress(true);
  //     try {
  //       await GoogleSignin.hasPlayServices();
  //       const { data: userData } = await GoogleSignin.signIn();
  //       if (!userData) return;
  //       if (userData.idToken) {
  //         const { data, error } = await supabase.auth.signInWithIdToken({
  //           provider: "google",
  //           token: userData.idToken,
  //         });
  //         if (error) {
  //           console.log(error.message);
  //         } else {
  //           console.log(data);
  //         }
  //       } else {
  //         return;
  //       }
  //     } catch (error: any) {
  //       if (error.code === statusCodes.SIGN_IN_CANCELLED) {
  //         // user cancelled the login flow
  //         console.log("Google sign in cancelled");
  //       } else if (error.code === statusCodes.IN_PROGRESS) {
  //         // operation (e.g. sign in) is in progress already
  //         console.log("Auth status in progress");
  //       } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
  //         // play services not available or outdated
  //         console.log("Google play services not found");
  //       } else {
  //         // some other error happened
  //         console.log(error.message);
  //       }
  //     } finally {
  //       setIsSigninInProgress(false);
  //     }
  //   };
  //   return (
  //     <>
  //       <GoogleSigninButton
  //         size={GoogleSigninButton.Size.Wide}
  //         color={GoogleSigninButton.Color.Light}
  //         onPress={signIn}
  //         disabled={isSigninInProgress}
  //       />
  //     </>
  //   );
}
