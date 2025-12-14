import React, { useRef, useState, useEffect } from "react";
import {
  Animated,
  BackHandler,
  Dimensions,
  Keyboard,
  Platform,
  Alert,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
} from "react-native";
import { useUserContext } from "../../../context/UserContext";
import ModalHeader from "./Header";
import PostContent from "./PostContent";
import OptionsPanel from "./OptionsSection";
import { compressImage, uploadImages } from "./imageUtils";
import { createPostRequest } from "./imageUtils";
import * as ImagePicker from "expo-image-picker";
const { height: SCREEN_HEIGHT } = Dimensions.get("window");

interface CreatePostModalProps {
  isVisible: boolean;
  onClose: () => void;
  mediaUrl: string | null;
  userName: string;
  jwtToken: string;
}

const CreatePostModal: React.FC<CreatePostModalProps> = ({
  isVisible,
  onClose,
  mediaUrl: initialMediaUrl,
  userName,
  jwtToken,
}) => {
  const { user } = useUserContext();
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const [postText, setPostText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [preview, setPreview] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  // Setup animations and listeners
  useEffect(() => {
    // Keyboard event listeners
    const keyboardWillShow =
      Platform.OS === "ios"
        ? Keyboard.addListener("keyboardWillShow", (e) => {
            setKeyboardHeight(e.endCoordinates.height);
          })
        : Keyboard.addListener("keyboardDidShow", (e) => {
            setKeyboardHeight(e.endCoordinates.height);
          });

    const keyboardWillHide =
      Platform.OS === "ios"
        ? Keyboard.addListener("keyboardWillHide", () => {
            setKeyboardHeight(0);
          })
        : Keyboard.addListener("keyboardDidHide", () => {
            setKeyboardHeight(0);
          });

    // Slide-in animation
    if (isVisible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 70,
        friction: 8,
      }).start();
    }

    // Back handler
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (isVisible) {
          handleClose();
          return true;
        }
        return false;
      }
    );

    return () => {
      keyboardWillShow.remove();
      keyboardWillHide.remove();
      backHandler.remove();
    };
  }, [isVisible]);

  const handleClose = () => {
    Keyboard.dismiss();
    Animated.spring(slideAnim, {
      toValue: SCREEN_HEIGHT,
      useNativeDriver: true,
      tension: 40,
      friction: 8,
    }).start(() => {
      onClose();
      setPostText("");
      setSelectedImages([]);
      setIsTyping(false);
    });
  };

  const handleTextChange = (text: string) => {
    setPostText(text);
    setIsTyping(text.length > 0);
  };

  const handleImageSelection = async () => {
    try {
      const result = await pickImages();
      if (!result.canceled && result.assets) {
        const compressedUris = await Promise.all(
          result.assets.map(async (asset) => await compressImage(asset.uri))
        );
        setSelectedImages(compressedUris);
        setPreview(true);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to select image");
    }
  };

  const pickImages = async () => {
    // Request permissions
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert(
        "Permission Required",
        "Please grant permission to access your photos"
      );
      return { canceled: true, assets: [] };
    }

    // Launch image picker
    return await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      allowsMultipleSelection: true,
      selectionLimit: 3,
      aspect: [4, 3],
      quality: 0.2,
    });
  };

  const createPost = async () => {
    try {
      setIsLoading(true);

      // Extract any links from the post text
      const urlRegex = /(https?:\/\/[^\s]+)/g;
      const links = postText.match(urlRegex) || [];

      // Create the post with link metadata
      const postResponse = await createPostRequest({
        jwtToken,
        userId: user.user_id,
        description: postText,
        links: links.length > 0 ? links : undefined,
      });

      // Upload images if there are any and post creation succeeded
      if (
        postResponse.base_response.status === "Success" &&
        selectedImages.length > 0
      ) {
        await uploadImages(
          postResponse.posts[0].post_id,
          selectedImages,
          jwtToken
        );
      }

      handleClose();
      Alert.alert("Success", "Post created successfully!");
    } catch (error) {
      console.error("Error creating post:", error);
      Alert.alert("Error", "Failed to create post. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const removeImage = (index: number) => {
    const newImages = selectedImages.filter((_, i) => i !== index);
    setSelectedImages(newImages);
    if (newImages.length === 0) {
      setPreview(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <Animated.View
        style={{
          flex: 1,
          backgroundColor: "white",
          transform: [{ translateY: slideAnim }],
        }}
      >
        <ModalHeader
          onClose={handleClose}
          canPost={postText.length > 0}
          isLoading={isLoading}
          onPost={createPost}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <PostContent
            userName={userName}
            userImage={initialMediaUrl}
            postText={postText}
            onTextChange={handleTextChange}
            isLoading={isLoading}
            setIsInputFocused={setIsInputFocused}
            selectedImages={selectedImages}
            onRemoveImage={removeImage}
          />

          {selectedImages.length === 0 && (
            <OptionsPanel
              isInputFocused={isInputFocused}
              keyboardHeight={keyboardHeight}
              isLoading={isLoading}
              onImageSelection={handleImageSelection}
              postText={postText}
            />
          )}
        </KeyboardAvoidingView>
      </Animated.View>
    </TouchableWithoutFeedback>
  );
};
export default CreatePostModal;
