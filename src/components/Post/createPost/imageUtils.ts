
import * as ImageManipulator from "expo-image-manipulator";
import { Alert } from "react-native";

/**
 * Compresses an image to reduce its size
 * @param uri URI of the image to compress
 * @returns URI of the compressed image
 */
export const compressImage = async (uri: string): Promise<string> => {
  try {
    // Get the original image dimensions
    const { width, height } = await ImageManipulator.manipulateAsync(
      uri,
      [],
      {
        format: ImageManipulator.SaveFormat.JPEG,
      }
    );

    // Calculate the new dimensions while maintaining the aspect ratio
    const maxWidth = 800;
    const maxHeight = 600;
    const ratio = Math.min(maxWidth / width, maxHeight / height);
    const newWidth = width * ratio;
    const newHeight = height * ratio;

    // Resize the image to the new dimensions
    const manipulatedImage = await ImageManipulator.manipulateAsync(
      uri,
      [
        {
          resize: {
            width: newWidth,
            height: newHeight,
          },
        },
      ],
      {
        compress: 0.5, // Very high compression (5% quality)
        format: ImageManipulator.SaveFormat.WEBP,
      }
    );
    return manipulatedImage.uri;
  } catch (error) {
    console.error("Image compression failed:", error);
    return uri; // Return original URI if compression fails
  }
};

/**
 * Uploads multiple images to the server
 * @param postId ID of the post to associate images with
 * @param imageUris Array of image URIs to upload
 * @param jwtToken JWT token for authentication
 * @returns Server response
 */
export const uploadImages = async (
  postId: string,
  imageUris: string[],
  jwtToken: string
) => {
  try {
    // Create a FormData object for all images
    const formData = new FormData();

    // Append each image to the FormData
    imageUris.forEach((imageUri, index) => {
      // Get file extension from URI
      const fileExtension = imageUri.split(".").pop() || "jpg";

      // Append each image with a unique key
      formData.append("images", {
        uri: imageUri,
        type: `image/${fileExtension}`,
        name: `photo${index + 1}.${fileExtension}`,
      } as any);
    });

    // Append the payload data
    formData.append(
      "payload",
      JSON.stringify({
        entity_id: postId,
        entity_type: "POST",
      })
    );

    const response = await fetch(
      "https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/images/",
      {
        method: "PUT",
        headers: {
          "X-Jwt-Token": jwtToken,
          "Content-Type": "multipart/form-data",
        },
        body: formData,
      }
    );

    if (!response.ok) {
      throw new Error(`Image upload failed with status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error uploading images:", error);
    Alert.alert(
      "Warning",
      "Post created but some images failed to upload. Please try again."
    );
    throw error;
  }
};
// File: components/CreatePostModal/apiService.ts
/**
 * Creates a new post
 * @param params Parameters for creating a post
 * @returns Server response
 */
export const createPostRequest = async ({
    jwtToken,
    userId,
    description
  }: {
    jwtToken: string;
    userId: string;
    description: string;
  }) => {
    const response = await fetch(
      "https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/post/",
      {
        method: "PUT",
        headers: {
          "X-Jwt-Token": jwtToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: userId,
          description: description,
          type: "PUBLIC",
        }),
      }
    );
  
    if (!response.ok) {
      throw new Error(`Failed to create post: ${response.status}`);
    }
  
    return await response.json();
  };
 