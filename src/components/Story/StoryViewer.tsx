import React, { memo, useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  Image,
  Text,
  TouchableOpacity,
  Modal,
  Animated,
  Dimensions,
  PanResponder,
  Alert,
  StyleSheet,
} from "react-native";

import { fetchMediaData, DeleteStory } from "../../action/action";
import AntDesign from "@expo/vector-icons/AntDesign";
import { SafeAreaView } from "react-native";
import { StatusBar } from "expo-status-bar";

// Add new interface for like data
interface LikeData {
  like_id: string;
  entity_id: string;
  type: string;
  created_at: string;
  like_user_data: {
    user_id: string;
    first_name: string;
    middle_name: string;
    last_name: string;
  };
}

interface FullScreenModalProps {
  visible: boolean;
  onClose: () => void;
  stories?: any[]; // Replace 'any' with your story type
  currentIndex?: number;
}

interface StoryViewerProps {
  visible: boolean;
  onClose: () => void;
  stories: any[];
  initialStoryIndex: number;
  isYourStory: boolean;
  onStoriesUpdate?: (updatedStories: any[]) => void; // New prop
  userId: string; // Add userId prop for like functionality
}

const StoryViewer: React.FC<StoryViewerProps> = ({
  visible,
  onClose,
  stories,
  initialStoryIndex,
  isYourStory,
  onStoriesUpdate, // New prop
  userId,
}) => {
  const [currentStoryIndex, setCurrentStoryIndex] = useState(initialStoryIndex);
  const [isPaused, setIsPaused] = useState(false);
  const [storyImages, setStoryImages] = useState<{
    [key: string]: string | null;
  }>({});
  const [loading, setLoading] = useState(true);
  const [localStories, setLocalStories] = useState(stories);
  const [isDeleting, setIsDeleting] = useState(false);
  const progressAnimation = useRef(new Animated.Value(0)).current;
  const loadingSpinValue = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef<Animated.CompositeAnimation | null>(null);
  const timerRef = useRef<NodeJS.Timeout>();
  const [likes, setLikes] = useState<LikeData[]>([]);
  const [isLiked, setIsLiked] = useState(false);
  const [isLikeLoading, setIsLikeLoading] = useState(false);

  useEffect(() => {
    setLocalStories(stories);
  }, [stories]);

  // Add function to fetch likes
  const fetchLikes = async (storyId: string) => {
    try {
      const response = await fetch(
        `https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/likes?entity_id=${storyId}`,
        {
          headers: {
            "Content-Type": "application/json",
            "X-Jwt-Token": "", // Add your JWT token here
          },
        }
      );
      const data = await response.json();
      setLikes(data.likes || []);
      // Check if current user has liked
      setIsLiked(
        data.likes?.some(
          (like: LikeData) => like.like_user_data.user_id === userId
        ) || false
      );
    } catch (error) {
      console.error("Error fetching likes:", error);
    }
  };

  // Add function to handle like/unlike
  const handleLike = async () => {
    if (isYourStory || isLikeLoading) return;

    setIsLikeLoading(true);
    try {
      const currentStory = stories[currentStoryIndex];
      const response = await fetch(
        "https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/like/",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "X-Jwt-Token": "", // Add your JWT token here
          },
          body: JSON.stringify({
            user_id: userId,
            entity_id: currentStory.id,
            parent_entity_id: currentStory.id,
            type: "STORY",
          }),
        }
      );

      if (response.ok) {
        setIsLiked(true);
        // Refetch likes to update the count
        await fetchLikes(currentStory.id);
      }
    } catch (error) {
      console.error("Error liking story:", error);
      Alert.alert("Error", "Failed to like the story. Please try again.");
    } finally {
      setIsLikeLoading(false);
    }
  };

  // Add useEffect to fetch likes when story changes
  useEffect(() => {
    if (visible && stories[currentStoryIndex]) {
      fetchLikes(stories[currentStoryIndex].id);
    }
  }, [visible, currentStoryIndex, stories]);

  // Preload next few images
  const preloadNextImages = async (currentIndex: number) => {
    const preloadCount = 2; // Number of next images to preload
    for (let i = 1; i <= preloadCount; i++) {
      const nextIndex = currentIndex + i;
      if (nextIndex < stories.length) {
        const nextStory = stories[nextIndex];
        if (!storyImages[nextStory.id]) {
          try {
            const mediaUrl = await fetchMediaData(nextStory.id, "STORY");
            setStoryImages((prev) => ({
              ...prev,
              [nextStory.id]: mediaUrl,
            }));
          } catch (error) {
            console.error(`Failed to preload image ${nextIndex}:`, error);
          }
        }
      }
    }
  };

  // Loading animation
  useEffect(() => {
    if (loading) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(loadingSpinValue, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(loadingSpinValue, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      loadingSpinValue.setValue(0);
    }
  }, [loading]);

  const handleDeleteStory = async () => {
    const currentStory = localStories[currentStoryIndex];
    if (!currentStory) return;

    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to delete this story?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setIsDeleting(true);
            const success = await DeleteStory(currentStory.id);
            setIsDeleting(false);

            if (success) {
              // Remove the deleted story from local stories
              const updatedStories = localStories.filter(
                (story) => story.id !== currentStory.id
              );

              // Update local state
              setLocalStories(updatedStories);

              // Call parent component's update method if provided
              if (onStoriesUpdate) {
                onStoriesUpdate(updatedStories);
              }

              if (updatedStories.length > 0) {
                // If there are remaining stories, adjust the current index
                const newIndex =
                  currentStoryIndex >= updatedStories.length
                    ? updatedStories.length - 1
                    : currentStoryIndex;

                setCurrentStoryIndex(newIndex);
              } else {
                // If no stories left, close the modal
                onClose();
              }

              Alert.alert("Story deleted successfully.");
            } else {
              Alert.alert("Failed to delete the story. Please try again.");
            }
          },
        },
      ]
    );
  };

  // Progress animation
  const startProgressAnimation = useCallback(() => {
    progressAnimation.setValue(0);
    progressAnim.current = Animated.timing(progressAnimation, {
      toValue: 1,
      duration: 5000,
      useNativeDriver: false,
    });
    progressAnim.current.start(({ finished }) => {
      if (finished && !isPaused) {
        if (currentStoryIndex < stories.length - 1) {
          setCurrentStoryIndex((prev) => prev + 1);
        } else {
          onClose();
        }
      }
    });
  }, [currentStoryIndex, isPaused]);

  // Handle long press
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        setIsPaused(true);
        progressAnim.current?.stop();
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }
      },
      onPanResponderRelease: () => {
        setIsPaused(false);
        startProgressAnimation();
      },
    })
  ).current;

  // Load current story and preload next images
  const loadStoryImages = async () => {
    setLoading(true);
    const currentStory = stories[currentStoryIndex];
    if (!storyImages[currentStory.id]) {
      try {
        const mediaUrl = await fetchMediaData(currentStory.id, "STORY");
        setStoryImages((prev) => ({
          ...prev,
          [currentStory.id]: mediaUrl,
        }));
      } catch (error) {
        console.error("Failed to load current story:", error);
      }
    }
    setLoading(false);
    preloadNextImages(currentStoryIndex);
  };

  useEffect(() => {
    if (visible) {
      loadStoryImages();
    }
  }, [visible, currentStoryIndex]);

  useEffect(() => {
    if (visible && !loading && !isPaused) {
      startProgressAnimation();
    }
    return () => {
      progressAnim.current?.stop();
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [visible, currentStoryIndex, loading, isPaused]);

  const handleTouchNavigation = (event: any) => {
    const screenWidth = Dimensions.get("window").width;
    const touchX = event.nativeEvent.locationX;

    if (touchX < screenWidth / 2) {
      if (currentStoryIndex > 0) {
        setCurrentStoryIndex((prev) => prev - 1);
      }
    } else {
      if (currentStoryIndex < stories.length - 1) {
        setCurrentStoryIndex((prev) => prev + 1);
      } else {
        onClose();
      }
    }
  };

  const currentStory = localStories[currentStoryIndex];
  const currentImage = storyImages[currentStory?.id];

  const spin = loadingSpinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  // Modify renderProgressBars to use localStories
  const renderProgressBars = () => {
    return localStories.map((_, index) => (
      <View key={index} className="flex-1 h-1 bg-gray-300/30 mx-0.5">
        <Animated.View
          className="h-full bg-white"
          style={{
            width:
              index === currentStoryIndex
                ? progressAnimation.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["0%", "100%"],
                  })
                : index < currentStoryIndex
                ? "100%"
                : "0%",
          }}
        />
      </View>
    ));
  };

  return (
    <Modal
      animationType="fade"
      visible={visible && localStories.length > 0}
      onRequestClose={onClose}
    >
      <SafeAreaView className="flex-1 bg-white">
        <StatusBar backgroundColor="black" barStyle="light-content" />
        <View className="flex-1 bg-black/90 justify-center">
          {!isYourStory && (
            <TouchableOpacity
              className="absolute bottom-12 right-5 z-10 flex-row items-center"
              onPress={handleLike}
            >
              <AntDesign
                name={isLiked ? "heart" : "hearto"}
                size={35}
                color={isLiked ? "red" : "white"}
              />
            </TouchableOpacity>
          )}

          {/* Close Button */}
          <TouchableOpacity className="absolute top-5 right-5 z-10">
            <AntDesign
              name="closecircle"
              size={24}
              color="white"
              onPress={() => onClose()}
            />
          </TouchableOpacity>

          {/* Delete Button */}

          {isYourStory && (
            <TouchableOpacity
              className="absolute top-5 left-5 z-10"
              onPress={handleDeleteStory}
              disabled={isDeleting}
            >
              <AntDesign name="delete" size={24} color="red" />
            </TouchableOpacity>
          )}

          <View className="absolute top-[60px] left-0 right-0 flex-row px-2">
            {renderProgressBars()}
          </View>

          {/* Story Viewer */}
          <TouchableOpacity
            className="flex-1 justify-center items-center"
            activeOpacity={1}
            onPress={handleTouchNavigation}
            {...panResponder.panHandlers}
          >
            {loading ? (
              <View className="w-full h-4/5 justify-center items-center">
                <Animated.View
                  className="w-10 h-10 rounded-full border-3 border-white border-t-transparent"
                  style={{ transform: [{ rotate: spin }] }}
                />
              </View>
            ) : currentImage ? (
              <Image
                source={{ uri: currentImage }}
                className="w-full h-4/5"
                resizeMode="contain"
              />
            ) : (
              <View className="w-full h-4/5 justify-center items-center bg-gray-800/20">
                <Text className="text-white text-base">
                  Image not available
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    height: "100%",
    width: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.9)",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    fontSize: 24,
    marginBottom: 20,
    color: "#fff",
  },
  controls: {
    position: "absolute",
    bottom: 40,
    width: "100%",
    alignItems: "center",
  },
  button: {
    padding: 12,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 8,
    minWidth: 100,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default StoryViewer;
