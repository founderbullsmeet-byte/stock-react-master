import React, { useState } from "react";
import {
  View,
  Modal,
  TouchableOpacity,
  Text,
  Alert,
  Image,
  StatusBar,
  ScrollView,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { Ionicons } from "@expo/vector-icons";
import { createStoryAndUploadImage } from "../../action/action";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface StoryUploadModalProps {
  isVisible: boolean;
  onClose: () => void;
  userId: string;
}

const StoryUploadModal: React.FC<StoryUploadModalProps> = ({
  isVisible,
  onClose,
  userId,
}) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const insets = useSafeAreaInsets();

  const storyOptions = [
    { id: 1, name: "Music", icon: "musical-notes" },
    { id: 2, name: "Text", icon: "text" },
    { id: 3, name: "Imagine", icon: "image" },
    { id: 4, name: "Boomerang", icon: "refresh-circle" },
    { id: 5, name: "Templates", icon: "grid" },
    { id: 6, name: "Effects", icon: "sparkles" },
    { id: 7, name: "Layouts", icon: "grid-outline" },
  ];

  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        "Permission Needed",
        "We need camera permissions to take photos."
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [9, 16],
      quality: 0.2,
    });

    if (!result.canceled) {
      const manipulatedImage = await cropAndResizeImage(result.assets[0].uri);
      setSelectedImage(manipulatedImage.uri);
      setIsPreviewMode(true);
    }
  };

  const openImageGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        "Permission Needed",
        "Sorry, we need camera roll permissions to make this work!"
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [9, 16],
      quality: 0.2,
    });

    if (!result.canceled) {
      const manipulatedImage = await cropAndResizeImage(result.assets[0].uri);
      setSelectedImage(manipulatedImage.uri);
      setIsPreviewMode(true);
    }
  };

  const cropAndResizeImage = async (uri: string) => {
    const { width, height } = await ImageManipulator.manipulateAsync(uri, [], {
      format: ImageManipulator.SaveFormat.JPEG,
    });

    const targetAspectRatio = 9 / 16;
    const originalAspectRatio = width / height;

    let cropWidth, cropHeight;

    if (originalAspectRatio > targetAspectRatio) {
      // Image is wider than the target aspect ratio
      cropHeight = height;
      cropWidth = height * targetAspectRatio;
    } else {
      // Image is taller than the target aspect ratio
      cropWidth = width;
      cropHeight = width / targetAspectRatio;
    }

    const cropX = (width - cropWidth) / 2;
    const cropY = (height - cropHeight) / 2;

    return await ImageManipulator.manipulateAsync(
      uri,
      [
        {
          crop: {
            originX: cropX,
            originY: cropY,
            width: cropWidth,
            height: cropHeight,
          },
        },
        { resize: { width: 450, height: 800 } },
      ],
      { compress: 0.8, format: ImageManipulator.SaveFormat.WEBP }
    );
  };

  const handleStoryUpload = async () => {
    if (!selectedImage) return;

    setIsUploading(true);
    try {
      await createStoryAndUploadImage(userId, selectedImage);
      Alert.alert("Success", "Your story has been shared!");
      handleClose();
    } catch (error) {
      console.error("Story upload error:", error);
      Alert.alert("Error", "Failed to share story. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    setIsPreviewMode(false);
    onClose();
  };

  const handleOptionPress = (optionName: string) => {
    Alert.alert(optionName, `${optionName} feature coming soon!`);
  };

  return (
    <Modal visible={isVisible} animationType="slide">
      <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
        <StatusBar barStyle="dark-content" />

        {!isPreviewMode ? (
          <View className="h-full">
            <View className="flex-row items-center justify-between px-4 py-2 border-b border-gray-200">
              <TouchableOpacity onPress={handleClose} className="p-2">
                <Ionicons name="close" size={24} color="black" />
              </TouchableOpacity>
              <Text className="text-black text-lg font-semibold">
                Create Story
              </Text>
              <TouchableOpacity className="p-2">
                <Ionicons name="settings-outline" size={22} color="black" />
              </TouchableOpacity>
            </View>

            <View>
              {/* Horizontal Scrollable Options */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {storyOptions.map((option) => (
                  <TouchableOpacity
                    key={option.id}
                    className="px-5 py-1 flex-row items-center h-14  bg-gray-100 m-2 rounded-xl"
                    onPress={() => handleOptionPress(option.name)}
                  >
                    <Ionicons
                      name={option.icon as any}
                      size={20}
                      color="black"
                    />
                    <Text className="text-black ml-2 font-medium">
                      {option.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Camera and Gallery Buttons */}
              <View className="flex-row justify-between px-4 py-4">
                <TouchableOpacity
                  className="flex-1 flex-row items-center justify-center bg-gray-100 rounded-xl py-4 mx-2"
                  onPress={openCamera}
                >
                  <Ionicons name="camera" size={24} color="black" />
                  <Text className="text-black ml-2 font-medium">Camera</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  className="flex-1 flex-row items-center justify-center bg-gray-100 rounded-xl py-4 mx-2"
                  onPress={openImageGallery}
                >
                  <Ionicons name="images" size={24} color="black" />
                  <Text className="text-black ml-2 font-medium">Gallery</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Empty flex-1 view for remaining space */}
            <View className="flex-1" />
          </View>
        ) : (
          <View className="flex-1">
            <Image
              source={{ uri: selectedImage }}
              className="absolute w-full h-full"
            />

            <View
              className="p-4 flex-row justify-between"
              style={{ marginTop: insets.top }}
            >
              <TouchableOpacity
                onPress={() => setIsPreviewMode(false)}
                className="p-2 bg-black/30 rounded-full"
              >
                <Ionicons name="arrow-back" size={24} color="white" />
              </TouchableOpacity>
            </View>

            <View
              className="absolute bottom-0 left-0 right-0 p-4"
              style={{ paddingBottom: insets.bottom + 16 }}
            >
              <TouchableOpacity
                className={`bg-black/75 rounded-lg p-4 items-center ${
                  isUploading ? "opacity-60" : ""
                }`}
                onPress={handleStoryUpload}
                disabled={isUploading}
              >
                <Text className="text-white text-base font-bold">
                  {isUploading ? "Sharing..." : "Share to Story"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
};

export default StoryUploadModal;
