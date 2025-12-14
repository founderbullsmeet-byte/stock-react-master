import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  Alert,
  SafeAreaView,
  ActivityIndicator,
} from "react-native";
import axios from "axios";
import { Post } from "../../../utils/types";
import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";

interface EditPostModalProps {
  visible: boolean;
  onClose: () => void;
  postId: string;
  userId: string;
  currentDescription: string;
  postList?: Post[];
  setPostList: React.Dispatch<React.SetStateAction<Post[]>>;
  imageUrls: string[];
  onRefresh?: () => void;
}

const EditPostModal: React.FC<EditPostModalProps> = ({
  visible,
  onClose,
  postId,
  userId,
  currentDescription,
  postList,
  setPostList,
  imageUrls,
  onRefresh,
}) => {
  const [editedDescription, setEditedDescription] =
    useState(currentDescription);
  const [isLoading, setIsLoading] = useState(false);
  const [localImageUris, setLocalImageUris] = useState<string[]>([]);
  const [downloading, setDownloading] = useState(false);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);

  useEffect(() => {
    if (visible && imageUrls.length > 0) {
      downloadImages();
    } else {
      // Reset local URIs when modal closes
      setLocalImageUris([]);
      setSelectedImages([]);
    }
  }, [visible]);

  const downloadImages = async () => {
    setDownloading(true);
    try {
      const uris = await Promise.all(
        imageUrls.map(async (url, index) => {
          try {
            // Create a local file URI
            const fileUri = `${
              FileSystem.cacheDirectory
            }post_${postId}_image_${index}_${Date.now()}.jpg`;

            // Download the file if it doesn't exist
            const downloadResult = await FileSystem.downloadAsync(url, fileUri);
            return downloadResult.uri;
          } catch (error) {
            console.error(`Failed to download image ${url}:`, error);
            return url; // fallback to original URL if download fails
          }
        })
      );

      setLocalImageUris(uris);
      setSelectedImages(uris); // Initialize selected images with downloaded images
      console.log("Downloaded image local URIs:", uris);
    } catch (error) {
      console.error("Error downloading images:", error);
      setLocalImageUris(imageUrls); // fallback to original URLs
      setSelectedImages(imageUrls);
    } finally {
      setDownloading(false);
    }
  };

  const handleRemoveImage = (index: number) => {
    // Check if we have more than one image before removing
    if (selectedImages.length > 1) {
      const newImages = [...selectedImages];
      newImages.splice(index, 1);
      setSelectedImages(newImages);
    } else {
      Alert.alert(
        "Cannot Remove",
        "Posts must have at least one image. Add another image before removing this one."
      );
    }
  };

  const handleAddImages = async () => {
    // If already have 2 images, don't allow adding more
    if (selectedImages.length >= 2) {
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.4,
      });

      if (!result.canceled) {
        const newImages = result.assets.map((asset) => asset.uri);
        // Ensure we don't exceed 2 images total
        const combinedImages = [...selectedImages, ...newImages];
        setSelectedImages(combinedImages.slice(0, 2));
      }
    } catch (error) {
      console.error("Error picking images:", error);
      Alert.alert("Error", "Failed to pick images. Please try again.");
    }
  };

  // Clean up downloaded images from cache
  const cleanupDownloadedImages = async () => {
    try {
      // Loop through each URI in localImageUris and delete if it's in the cache
      for (let i = 0; i < localImageUris.length; i++) {
        const uri = localImageUris[i];
        // Skip if uri is null or not a string
        if (!uri || typeof uri !== "string") continue;

        // Only delete if it's from our cache directory
        if (uri.includes(FileSystem.cacheDirectory || "")) {
          try {
            await FileSystem.deleteAsync(uri, { idempotent: true });
            console.log(`Deleted file: ${uri}`);
          } catch (deleteError) {
            console.log(`Error deleting file ${uri}: ${deleteError}`);
          }
        }
      }
      console.log("Completed cleanup of downloaded image files");
    } catch (error) {
      console.error("Error in cleanup function:", error);
    }
  };

  const uploadImages = async () => {
    if (selectedImages.length === 0) return;

    try {
      const formData = new FormData();

      // Add each image to the form data
      for (const uri of selectedImages) {
        const filename = uri.split("/").pop();
        const fileType = filename?.split(".").pop();

        formData.append("images", {
          uri,
          name: filename || `image_${Date.now()}.${fileType || "jpg"}`,
          type: `image/${fileType || "jpg"}`,
        } as any);
      }

      // Add the payload
      formData.append(
        "payload",
        JSON.stringify({
          entity_id: postId,
          entity_type: "POST",
        })
      );

      const response = await axios.put(
        "https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/images/",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error("Error uploading images:", error);
      throw error;
    }
  };

  const handleUpdatePost = async () => {
    if (!editedDescription?.trim()) {
      Alert.alert("Error", "Post description cannot be empty");
      return;
    }

    if (
      editedDescription?.trim() === currentDescription?.trim() &&
      selectedImages.length === imageUrls.length &&
      selectedImages.every((img, index) => img === imageUrls[index])
    ) {
      onClose();
      return;
    }

    setIsLoading(true);

    try {
      // First update the post description
      await axios.put(
        "https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/post/",
        {
          post_id: postId,
          user_id: userId,
          description: editedDescription.trim(),
          type: "PUBLIC",
        }
      );

      // Then upload the images if they've changed
      if (
        selectedImages.length !== imageUrls.length ||
        !selectedImages.every((img, index) => img === imageUrls[index])
      ) {
        await uploadImages();
      }

      // Update the local state
      if (postList) {
        const updatedPostList = postList.map((post) =>
          post.post_id === postId
            ? {
                ...post,
                description: editedDescription.trim(),
                // Note: The API might not return the updated image URLs immediately
                // You might need to refresh the post list or handle this differently
              }
            : post
        );
        setPostList(updatedPostList);
      }

      // Clean up the downloaded images
      await cleanupDownloadedImages();

      // Refresh the posts feed if onRefresh is provided
      if (onRefresh) {
        onRefresh();
      }

      Alert.alert("Success", "Post updated successfully");
      onClose();
    } catch (error) {
      console.error("Failed to update post:", error);
      Alert.alert("Error", "Failed to update post. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Also clean up when modal closes
  const handleCloseModal = () => {
    cleanupDownloadedImages();
    onClose();
  };

  const displayImageUris =
    localImageUris.length > 0 ? localImageUris : imageUrls;

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={handleCloseModal}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={handleCloseModal}
              style={styles.closeButton}
            >
              <Text style={styles.closeButtonText}>×</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Edit Post</Text>
            <TouchableOpacity
              onPress={handleUpdatePost}
              disabled={
                isLoading ||
                (editedDescription?.trim() === currentDescription?.trim() &&
                  selectedImages.length === imageUrls.length &&
                  selectedImages.every(
                    (img, index) => img === imageUrls[index]
                  ))
              }
            >
              <Text
                style={[
                  styles.saveButton,
                  (isLoading ||
                    (editedDescription?.trim() === currentDescription?.trim() &&
                      selectedImages.length === imageUrls.length &&
                      selectedImages.every(
                        (img, index) => img === imageUrls[index]
                      ))) &&
                    styles.saveButtonDisabled,
                ]}
              >
                {isLoading ? "Saving..." : "Save"}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content}>
            <TextInput
              multiline
              value={editedDescription}
              onChangeText={setEditedDescription}
              style={styles.textInput}
              placeholder="What's on your mind?"
              placeholderTextColor="#888"
              maxLength={63206}
            />

            {downloading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#1877F2" />
                <Text style={styles.loadingText}>Downloading images...</Text>
              </View>
            ) : (
              <View style={styles.imageSection}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.imageContainer}
                >
                  {selectedImages.map((uri, index) => (
                    <View key={index} style={styles.imageWrapper}>
                      <Image
                        source={{ uri }}
                        style={styles.image}
                        resizeMode="cover"
                      />
                      <TouchableOpacity
                        style={[
                          styles.removeImageButton,
                          selectedImages.length === 1 && styles.disabledButton,
                        ]}
                        onPress={() => handleRemoveImage(index)}
                      >
                        <Text style={styles.removeImageText}>×</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                  {/* Only show Add Images button if there are less than 2 images */}
                  {selectedImages.length < 2 && (
                    <TouchableOpacity
                      style={styles.addImageButton}
                      onPress={handleAddImages}
                    >
                      <Text style={styles.addImageText}>+ Add Images</Text>
                    </TouchableOpacity>
                  )}
                </ScrollView>
              </View>
            )}
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  closeButton: {
    padding: 5,
  },
  closeButtonText: {
    fontSize: 24,
    color: "#1877F2",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  saveButton: {
    color: "#1877F2",
    fontSize: 16,
    fontWeight: "bold",
  },
  saveButtonDisabled: {
    color: "#ccc",
  },
  content: {
    flex: 1,
    padding: 15,
  },
  textInput: {
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: "top",
  },
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    color: "#666",
  },
  imageSection: {
    marginTop: 20,
  },
  imageContainer: {
    flexDirection: "row",
  },
  imageWrapper: {
    position: "relative",
    marginRight: 10,
  },
  image: {
    width: 150,
    height: 150,
    borderRadius: 8,
  },
  removeImageButton: {
    position: "absolute",
    top: 5,
    right: 5,
    backgroundColor: "rgba(0,0,0,0.5)",
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  disabledButton: {
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  removeImageText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  addImageButton: {
    width: 150,
    height: 150,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  addImageText: {
    color: "#1877F2",
    fontSize: 16,
  },
});

export default EditPostModal;
