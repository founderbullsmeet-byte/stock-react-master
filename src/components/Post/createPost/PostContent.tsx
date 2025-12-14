import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  Image,
  TextInput,
  ActivityIndicator,
  TouchableOpacity,
  Linking,
} from "react-native";
import {
  FontAwesome,
  FontAwesome6,
  AntDesign,
  Ionicons,
} from "@expo/vector-icons";
import ImagePreviewGrid from "./ImagePreviewGrid";
import { debounce } from "lodash";

interface LinkPreviewData {
  title: string;
  description: string;
  image: string;
  url: string;
}

interface PostContentProps {
  userName: string;
  userImage: string | null;
  postText: string;
  onTextChange: (text: string) => void;
  isLoading: boolean;
  setIsInputFocused: (focused: boolean) => void;
  selectedImages: string[];
  onRemoveImage: (index: number) => void;
}

const PostContent: React.FC<PostContentProps> = ({
  userName,
  userImage,
  postText,
  onTextChange,
  isLoading,
  setIsInputFocused,
  selectedImages,
  onRemoveImage,
}) => {
  const inputRef = useRef<TextInput>(null);
  const [linkPreview, setLinkPreview] = useState<LinkPreviewData | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const [detectedUrl, setDetectedUrl] = useState<string | null>(null);
  const previousTextRef = useRef(postText);
  const previewTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  // Track URLs that have already failed
  const failedUrlsRef = useRef<Set<string>>(new Set());

  const urlRegex =
    /(https?:\/\/(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&\/=]*))/gi;

  // Extract URLs from text
  const extractUrls = (text: string): string[] => {
    const matches = text.match(urlRegex);
    return matches ? matches : [];
  };

  // Fetch link preview data
  const fetchLinkPreview = async (url: string) => {
    // Don't try to fetch again if this URL already failed
    if (failedUrlsRef.current.has(url)) {
      return;
    }

    setPreviewLoading(true);
    setPreviewError(false);

    try {
      const response = await fetch(
        `https://api.linkpreview.net/?key=c64791ac7d0745304bf986555242fd5e&q=${url}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch link preview");
      }

      const data = await response.json();
      console.log("Link preview data:", data);
      if (data && data.title) {
        setLinkPreview({
          title: data.title || "No title",
          description: data.description || "No description",
          image:
            data.image || "https://via.placeholder.com/200x150?text=No+Image",
          url: url,
        });
      } else {
        setPreviewError(true);
        failedUrlsRef.current.add(url); // Remember this URL failed
      }
    } catch (error) {
      // console.error("Error fetching link preview:", error);
      setPreviewError(true);
      failedUrlsRef.current.add(url); // Remember this URL failed
    } finally {
      setPreviewLoading(false);
    }
  };

  // Debounced version of fetchLinkPreview to prevent too many API calls
  const debouncedFetchLinkPreview = useCallback(
    debounce((url: string) => {
      fetchLinkPreview(url);
    }, 800),
    []
  );

  // Process text changes to detect links
  useEffect(() => {
    // Check if text has changed
    if (postText !== previousTextRef.current) {
      previousTextRef.current = postText;

      const urls = extractUrls(postText);

      // Multiple links detected - don't show preview
      if (urls.length > 1) {
        setLinkPreview(null);
        setDetectedUrl(null);
        return;
      }

      // Single link detected
      if (urls.length === 1) {
        const newUrl = urls[0];

        // If URL is different from the one we already have, and hasn't failed before, fetch new preview
        if (newUrl !== detectedUrl && !failedUrlsRef.current.has(newUrl)) {
          setDetectedUrl(newUrl);
          debouncedFetchLinkPreview(newUrl);
        }
      } else {
        // No links in text, clear preview
        setLinkPreview(null);
        setDetectedUrl(null);
      }
    }
  }, [postText]);

  // Effect to handle the removal of the preview after a timeout
  useEffect(() => {
    if (previewError || (previewLoading && !linkPreview)) {
      previewTimeoutRef.current = setTimeout(() => {
        setLinkPreview(null);
        setPreviewError(false);
        setPreviewLoading(false);
        // We don't clear detectedUrl here to remember what URL we already tried
      }, 2000); // 2 seconds timeout
    }

    return () => {
      if (previewTimeoutRef.current) {
        clearTimeout(previewTimeoutRef.current);
      }
    };
  }, [previewError, previewLoading, linkPreview]);

  // Function to handle opening the link
  const handleOpenLink = () => {
    if (detectedUrl) {
      Linking.openURL(detectedUrl);
    }
  };

  // Function to remove the link preview
  const handleRemovePreview = () => {
    setLinkPreview(null);
    if (detectedUrl) {
      // Add to failed URLs when user manually removes preview
      failedUrlsRef.current.add(detectedUrl);
    }
    setDetectedUrl(null);
  };

  // Reset failed URLs when component unmounts or when explicitly called
  const resetFailedUrls = () => {
    failedUrlsRef.current.clear();
  };

  return (
    <View className="flex-1">
      <View className="p-4">
        <View className="flex-row items-center">
          <Image
            source={{
              uri: userImage || "https://via.placeholder.com/40",
            }}
            className="w-16 h-16 rounded-full mr-3"
            resizeMode="contain"
          />
          <View>
            <Text
              className="font-medium text-2xl"
              style={{
                fontFamily: "Montserrat_600SemiBold",
              }}
            >
              {userName}
            </Text>
            <View className="flex-row mt-1 space-x-2">
              <TouchableOpacity className="flex-row items-center bg-violet-100 rounded-md px-3 py-2">
                <FontAwesome name="users" size={15} color="#7b57ef" />
                <Text
                  className="text-md ml-2 text-custom-violet font-medium"
                  style={{
                    fontFamily: "Montserrat_500Medium",
                  }}
                >
                  Friends
                </Text>
                <AntDesign
                  name="caretdown"
                  size={10}
                  color="#7b57ef"
                  className="ml-2"
                />
              </TouchableOpacity>

              <TouchableOpacity className="flex-row items-center bg-violet-100 rounded-md px-3 ml-2 py-1">
                <FontAwesome6
                  name="wand-magic-sparkles"
                  size={15}
                  color="#7b57ef"
                />
                <Text
                  className="text-sm ml-2 text-custom-violet font-medium"
                  style={{
                    fontFamily: "Montserrat_500Medium",
                  }}
                >
                  AI Label
                </Text>
                <AntDesign
                  name="caretdown"
                  size={10}
                  color="#7b57ef"
                  className="ml-2"
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Text Input */}
        <TextInput
          ref={inputRef}
          placeholder="What's on your mind?"
          placeholderTextColor="rgba(150, 150, 150, 1)"
          className="text-lg mt-7"
          multiline
          value={postText}
          onChangeText={onTextChange}
          onFocus={() => setIsInputFocused(true)}
          onBlur={() => setIsInputFocused(false)}
          style={{
            maxHeight: 200,
            fontSize: 18,
            color: "#3b3a38",
            fontFamily: "Montserrat_500Medium",
          }}
          editable={!isLoading}
        />

        {/* Link Preview */}
        {detectedUrl && (
          <View className="mt-4 rounded-lg overflow-hidden">
            {/* Loading state */}
            {previewLoading && (
              <View className="h-32 bg-gray-100 items-center justify-center">
                <ActivityIndicator size="large" color="#7b57ef" />
                <Text className="mt-2 text-gray-500">Loading preview...</Text>
              </View>
            )}

            {/* Error state */}
            {previewError && !previewLoading && (
              <View className="h-24 bg-gray-100 items-center justify-center">
                <Ionicons name="warning-outline" size={24} color="#f87171" />
                <Text className="mt-2 text-gray-600">
                  Couldn't load link preview
                </Text>
              </View>
            )}

            {/* Link preview content */}
            {linkPreview && !previewLoading && !previewError && (
              <View>
                {/* Close button */}
                <TouchableOpacity
                  onPress={handleRemovePreview}
                  className="absolute right-2 top-2 z-10 bg-black/50 rounded-full p-1"
                >
                  <Ionicons name="close" size={16} color="#ffffff" />
                </TouchableOpacity>

                {/* Image */}
                <Image
                  source={{ uri: linkPreview.image }}
                  className="w-full h-48"
                  resizeMode="contain"
                />

                {/* Content */}
                <View className="p-3 bg-white">
                  <Text
                    className="text-base font-semibold mb-1"
                    numberOfLines={2}
                    style={{ fontFamily: "Montserrat_600SemiBold" }}
                  >
                    {linkPreview.title}
                  </Text>

                  <Text
                    className="text-sm text-gray-600 mb-3"
                    numberOfLines={2}
                    style={{ fontFamily: "Montserrat_400Regular" }}
                  >
                    {linkPreview.description}
                  </Text>

                  <TouchableOpacity
                    onPress={handleOpenLink}
                    className="bg-violet-600 py-2 rounded-md flex-row justify-center items-center"
                  >
                    <Text className="text-white font-medium text-center">
                      Open Link
                    </Text>
                    <Ionicons
                      name="open-outline"
                      size={16}
                      color="#ffffff"
                      className="ml-1"
                    />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        )}

        {/* Selected Image Preview */}
        {selectedImages.length > 0 && (
          <ImagePreviewGrid
            images={selectedImages}
            onRemoveImage={onRemoveImage}
          />
        )}
      </View>
    </View>
  );
};

export default PostContent;
