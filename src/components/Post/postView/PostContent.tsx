import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  FlatList,
  Modal,
  SafeAreaView,
  StatusBar,
  Pressable,
  ActivityIndicator,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { debounce } from "lodash";

interface LinkPreviewData {
  title: string;
  description: string;
  image: string;
  url: string;
}

interface ImageViewerModalProps {
  visible: boolean;
  imageUrl: string;
  onClose: () => void;
}

interface PostContentProps {
  description: string;
  imageUrls?: string[];
  onImageError: () => void;
}

const PostContent: React.FC<PostContentProps> = ({
  description,
  imageUrls = [],
  onImageError,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showSeeMore, setShowSeeMore] = useState(false);
  const [imageDimensions, setImageDimensions] = useState<
    Map<string, { width: number; height: number }>
  >(new Map());
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState<string>("");
  const scrollViewRef = useRef<FlatList>(null);

  // Link preview state
  const [linkPreview, setLinkPreview] = useState<LinkPreviewData | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const [detectedUrl, setDetectedUrl] = useState<string | null>(null);
  const failedUrlsRef = useRef<Set<string>>(new Set());
  const urlRegex =
    /(https?:\/\/(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&\/=]*))/gi;

  const screenWidth = Dimensions.get("window").width;
  const maxImageWidth = screenWidth * 0.92;
  const imageWidth = maxImageWidth - 35;

  const toggleExpanded = () => setIsExpanded((prev) => !prev);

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
      // console.log("Link preview data:", data);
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
      //console.error("Error fetching link preview:", error);
      setPreviewError(true);
      failedUrlsRef.current.add(url); // Remember this URL failed
    } finally {
      setPreviewLoading(false);
    }
  };

  // Debounced version of fetchLinkPreview
  const debouncedFetchLinkPreview = useCallback(
    debounce((url: string) => {
      fetchLinkPreview(url);
    }, 800),
    []
  );

  // Check for links in the description and fetch preview
  useEffect(() => {
    const urls = extractUrls(description);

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
  }, [description]);

  // Handle link tap
  const handleLinkPress = (url: string) => {
    Linking.openURL(url);
  };

  // Remove link preview
  const handleRemovePreview = () => {
    setLinkPreview(null);
    if (detectedUrl) {
      failedUrlsRef.current.add(detectedUrl);
    }
    setDetectedUrl(null);
  };

  // Render text with links highlighted
  const renderTextWithLinks = () => {
    const urls = extractUrls(description);

    if (urls.length === 0) {
      return (
        <Text
          className="text-gray-700 font-sans"
          style={{
            fontFamily: "Montserrat_500Medium",
            fontSize: 16,
          }}
          numberOfLines={isExpanded ? undefined : 3}
          ellipsizeMode="tail"
          onTextLayout={(e) => {
            const { lines } = e.nativeEvent;
            if (lines.length > 3 && !showSeeMore) {
              setShowSeeMore(true);
            }
          }}
        >
          {description}
          {showSeeMore && !isExpanded && " ..."}
        </Text>
      );
    }

    const parts = description.split(urlRegex);
    const matches = description.match(urlRegex) || [];

    return (
      <Text
        className="text-gray-700 font-sans"
        style={{
          fontFamily: "Montserrat_500Medium",
          fontSize: 16,
        }}
        numberOfLines={isExpanded ? undefined : 3}
        ellipsizeMode="tail"
        onTextLayout={(e) => {
          const { lines } = e.nativeEvent;
          if (lines.length > 3 && !showSeeMore) {
            setShowSeeMore(true);
          }
        }}
      >
        {parts.map((part, index) => {
          // If this part matches a URL
          if (matches.includes(part)) {
            return (
              <Text
                key={index}
                style={{ color: "#3b82f6" }}
                onPress={() => handleLinkPress(part)}
              >
                {part}
              </Text>
            );
          }
          return <Text key={index}>{part}</Text>;
        })}
        {showSeeMore && !isExpanded && " ..."}
      </Text>
    );
  };

  useEffect(() => {
    imageUrls.forEach((url) => {
      Image.getSize(
        url,
        (width, height) => {
          setImageDimensions((prev) =>
            new Map(prev).set(url, { width, height })
          );
        },
        onImageError
      );
    });
  }, [imageUrls]);

  const ImageViewerModal: React.FC<ImageViewerModalProps> = ({
    visible,
    imageUrl,
    onClose,
  }) => {
    const [loading, setLoading] = useState(true);
    const [imageDimensions, setImageDimensions] = useState<{
      width: number;
      height: number;
    } | null>(null);

    const screenWidth = Dimensions.get("window").width;
    const screenHeight = Dimensions.get("window").height;

    useEffect(() => {
      if (imageUrl) {
        Image.getSize(
          imageUrl,
          (width, height) => {
            setImageDimensions({ width, height });
          },
          (error) => console.error("Error getting image size:", error)
        );
      }
    }, [imageUrl]);

    const calculateModalImageDimensions = () => {
      if (!imageDimensions)
        return { width: screenWidth, height: screenHeight * 0.6 };

      const imageRatio = imageDimensions.width / imageDimensions.height;
      const screenRatio = screenWidth / screenHeight;

      if (imageRatio > screenRatio) {
        // Image is wider than screen ratio
        const width = screenWidth;
        const height = screenWidth / imageRatio;
        return { width, height };
      } else {
        // Image is taller than screen ratio
        const height = screenHeight * 0.8; // Use 80% of screen height
        const width = height * imageRatio;
        return { width, height };
      }
    };

    return (
      <Modal
        visible={visible}
        transparent={false}
        animationType="fade"
        onRequestClose={onClose}
      >
        <SafeAreaView style={styles.modalContainer}>
          <StatusBar barStyle="light-content" />
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={28} color="white" />
            </TouchableOpacity>
          </View>

          <Pressable onPress={onClose} style={styles.modalImageContainer}>
            <Image
              source={{ uri: imageUrl }}
              style={[styles.modalImage, calculateModalImageDimensions()]}
              resizeMode="contain"
              onLoadStart={() => setLoading(true)}
              onLoadEnd={() => setLoading(false)}
            />
            {loading && (
              <ActivityIndicator
                size="large"
                color="white"
                style={styles.loader}
              />
            )}
          </Pressable>
        </SafeAreaView>
      </Modal>
    );
  };

  const calculateImageDimensions = (url: string) => {
    const dimensions = imageDimensions.get(url);
    if (!dimensions) return { width: imageWidth, height: 300 };

    const aspectRatio = dimensions.width / dimensions.height;
    const scaledHeight = imageWidth / aspectRatio;

    return {
      width: imageWidth,
      height: 350,
    };
  };

  const handleImagePress = (url: string) => {
    setSelectedImageUrl(url);
    setModalVisible(true);
  };

  const renderImage = ({
    item: url,
    index,
  }: {
    item: string;
    index: number;
  }) => (
    <Pressable
      style={[styles.imageContainer, { width: imageWidth }]}
      onPress={() => handleImagePress(url)}
    >
      <Image
        source={{ uri: url }}
        style={[styles.image, calculateImageDimensions(url)]}
        onError={onImageError}
      />
    </Pressable>
  );

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setActiveIndex(viewableItems[0].index);
    }
  }).current;

  return (
    <>
      <View className="px-5 pb-2">
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {renderTextWithLinks()}

          {showSeeMore && (
            <TouchableOpacity onPress={toggleExpanded}>
              <Text
                className="text-purple-500"
                style={{
                  fontFamily: "Montserrat_500Medium",
                  marginLeft: 4,
                }}
              >
                {isExpanded ? "Show Less" : "See More"}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Link Preview */}
        {detectedUrl &&
          !previewError &&
          (imageUrls && imageUrls.length ? false : true) && (
            <View style={styles.linkPreviewContainer}>
              {/* Loading state */}
              {previewLoading && (
                <View style={styles.previewLoadingContainer}>
                  <ActivityIndicator size="large" color="#7b57ef" />
                  <Text style={styles.previewLoadingText}>
                    Loading preview...
                  </Text>
                </View>
              )}

              {/* Error state */}
              {previewError && !previewLoading && (
                <View style={styles.previewErrorContainer}>
                  <Ionicons name="warning-outline" size={24} color="#f87171" />
                  <Text style={styles.previewErrorText}>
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
                    style={styles.previewCloseButton}
                  >
                    <Ionicons name="close" size={16} color="#ffffff" />
                  </TouchableOpacity>

                  {/* Image */}
                  <Image
                    source={{ uri: linkPreview.image }}
                    style={styles.previewImage}
                    resizeMode="contain"
                  />

                  {/* Content */}
                  <View style={styles.previewContent}>
                    <Text style={styles.previewTitle} numberOfLines={2}>
                      {linkPreview.title}
                    </Text>

                    <Text style={styles.previewDescription} numberOfLines={2}>
                      {linkPreview.description}
                    </Text>

                    <TouchableOpacity
                      onPress={() => handleLinkPress(linkPreview.url)}
                      style={styles.previewOpenButton}
                    >
                      <Text style={styles.previewOpenText}>Open Link</Text>
                      <Ionicons
                        name="open-outline"
                        size={16}
                        color="#ffffff"
                        style={{ marginLeft: 4 }}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          )}
      </View>

      {imageUrls.length > 0 && (
        <View style={styles.carouselContainer}>
          <FlatList
            ref={scrollViewRef}
            data={imageUrls}
            renderItem={renderImage}
            keyExtractor={(item) => item}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={{
              itemVisiblePercentThreshold: 50,
            }}
          />

          {imageUrls.length > 1 && (
            <View style={styles.pagination}>
              {imageUrls.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.paginationDot,
                    index === activeIndex && styles.paginationDotActive,
                  ]}
                />
              ))}
            </View>
          )}
        </View>
      )}

      <ImageViewerModal
        visible={modalVisible}
        imageUrl={selectedImageUrl}
        onClose={() => setModalVisible(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  carouselContainer: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  imageContainer: {
    borderRadius: 8,
    overflow: "hidden",
    marginRight: 8,
  },
  image: {
    resizeMode: "cover",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  paginationDot: {
    width: 6,
    height: 6,
    borderRadius: 4,
    backgroundColor: "#D1D5DB",
    marginHorizontal: 4,
  },
  paginationDotActive: {
    backgroundColor: "#7b57ef",
    width: 8,
    height: 8,
    borderRadius: 6,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "black",
  },
  header: {
    padding: 16,
    flexDirection: "row",
    justifyContent: "flex-end",
    zIndex: 1,
  },
  closeButton: {
    padding: 8,
  },
  modalImageContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  modalImage: {
    alignSelf: "center",
  },
  loader: {
    position: "absolute",
    alignSelf: "center",
  },
  // Link preview styles
  linkPreviewContainer: {
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    overflow: "hidden",
  },
  previewLoadingContainer: {
    height: 120,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  previewLoadingText: {
    marginTop: 8,
    color: "#6B7280",
    fontFamily: "Montserrat_500Medium",
  },
  previewErrorContainer: {
    height: 90,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  previewErrorText: {
    marginTop: 8,
    color: "#6B7280",
    fontFamily: "Montserrat_500Medium",
  },
  previewCloseButton: {
    position: "absolute",
    right: 8,
    top: 8,
    zIndex: 10,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 999,
    padding: 4,
  },
  previewImage: {
    width: "100%",
    height: 180,
    backgroundColor: "#F3F4F6",
  },
  previewContent: {
    padding: 12,
    backgroundColor: "white",
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
    fontFamily: "Montserrat_600SemiBold",
  },
  previewDescription: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 12,
    fontFamily: "Montserrat_400Regular",
  },
  previewOpenButton: {
    backgroundColor: "#7b57ef",
    padding: 8,
    borderRadius: 6,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  previewOpenText: {
    color: "white",
    fontWeight: "500",
    fontFamily: "Montserrat_500Medium",
    textAlign: "center",
  },
});

export default PostContent;
