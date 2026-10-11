import * as ImageManipulator from "expo-image-manipulator";

import { supabase } from "../utils/supabase";
import { User } from "@/models/authModels";

export const compressAndUploadImage = async (
  user: User | null | undefined,
  bucket: string,
  uri: string,
  folderName?: string,
) => {
  try {
    console.log("Starting image compression and upload process...");

    if (!user) {
      console.error("User not authenticated");
      throw new Error("User not authenticated");
    }

    console.log("Compressing image...");
    // Compress the image
    const compressedImage = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 800 } }], // Resize to max width of 800px
      { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG },
    );
    console.log("Image compressed successfully:", compressedImage.uri);

    // Generate a unique filename
    const filename = `${folderName || user.user_id}/${Date.now()}.jpg`;
    console.log("Generated filename:", filename);

    const fileResponse = await fetch(compressedImage.uri);
    if (!fileResponse.ok) {
      throw new Error("Failed to read compressed image");
    }
    const arrayBuffer = await fileResponse.arrayBuffer();

    // Upload to Supabase Storage with retry logic
    // let uploadError = null;
    // let retryCount = 0;
    // const maxRetries = 3;

    // while (retryCount < maxRetries) {
    try {
      console.log(`Attempting upload (attempt 1)...`);
      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(filename, arrayBuffer, {
          contentType: "image/jpeg",
          upsert: true,
        });

      if (error) {
        console.error("Upload error:", error);
        // uploadError = error;
        // retryCount++;
        // if (retryCount < maxRetries) {
        //   console.log('Retrying in 1 second...');
        //   await new Promise((resolve) => setTimeout(resolve, 1000));
        //   continue;
        // }
        throw error;
      }

      console.log("Upload successful, getting public URL...");
      // Get the public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from(bucket).getPublicUrl(filename);
      console.log("Public URL generated:", publicUrl);

      return publicUrl;
    } catch (error) {
      console.error("Upload attempt failed:", error);
      //   uploadError = error;
      //   retryCount++;
      //   if (retryCount < maxRetries) {
      //     console.log('Retrying in 1 second...');
      //     await new Promise((resolve) => setTimeout(resolve, 1000));
      //     continue;
      //   }
      throw error;
    }
    // }

    // throw uploadError;
  } catch (error) {
    console.error("Error in compressAndUploadImage:", error);
    throw error;
  }
};
