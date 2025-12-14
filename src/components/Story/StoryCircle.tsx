import React, { memo, useState, useEffect } from "react";
import { View, Image, Text, TouchableOpacity, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { fetchMediaData } from "../../action/action";
import StoryUploadModal from "./StoryUploadModal";
import { useUserContext } from "../../context/UserContext";

type StoryCircleProps = {
  story: {
    user_id: string;
    id: string;
    name: string;
    hasUnseenStory: boolean;
    isYourStory?: boolean;
  };
  onPress: () => void;
  onStoriesRefresh: () => void;
};

const StoryCircle = memo(
  ({ story, onPress, onStoriesRefresh }: StoryCircleProps) => {
    const { user } = useUserContext();
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [isUploadModalVisible, setIsUploadModalVisible] = useState(false);

    const handleAddStory = () => {
      setIsUploadModalVisible(true);
    };

    const handleModalClose = () => {
      setIsUploadModalVisible(false);
      onStoriesRefresh(); // Refresh stories
    };

    useEffect(() => {
      if (story.isYourStory) {
        // For your own story, use the user's existing mediaUrl
        setImageUrl(user.mediaUrl);
      } else {
        // For other stories, fetch media data
        const loadImage = async () => {
          const mediaUrl = await fetchMediaData(story.user_id, "USER");
          setImageUrl(mediaUrl);
        };
        loadImage();
      }
    }, [story.user_id, user.mediaUrl, story.isYourStory]);

    return (
      <TouchableOpacity style={styles.container} onPress={onPress}>
        <LinearGradient
          colors={
            story.hasUnseenStory
              ? ["#7b57ef", "#f0b241"]
              : ["#C0C0C0", "#C0C0C0"]
          }
          style={styles.gradientBorder}
        >
          <View style={styles.innerCircle}>
            <Image
              source={{
                uri:
                  imageUrl ||
                  (story.isYourStory
                    ? user.mediaUrl
                    : "https://wyzguyscybersecurity.com/wp-content/uploads/2015/12/anonymous-avatar.jpg"),
              }}
              style={styles.image}
              resizeMode="cover"
            />
          </View>
        </LinearGradient>

        {story.isYourStory && (
          <TouchableOpacity
            onPress={handleAddStory}
            style={styles.addStoryButton}
          >
            <Text style={styles.addStoryText}>+</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.storyName}>
          {story.isYourStory ? "Your Story" : story.name.split(" ")[0]}
        </Text>

        {isUploadModalVisible && (
          <StoryUploadModal
            isVisible={isUploadModalVisible}
            onClose={handleModalClose}
            userId={user.user_id}
          />
        )}
      </TouchableOpacity>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginRight: 10,
    position: "relative",
  },
  gradientBorder: {
    padding: 3,
    borderRadius: 50,
    marginBottom: 2,
  },
  innerCircle: {
    backgroundColor: "white",
    borderRadius: 50,
    padding: 2,
    position: "relative",
  },
  image: {
    width: 70,
    height: 70,
    borderRadius: 50,
  },
  addStoryButton: {
    position: "absolute",
    bottom: 15, // Position it slightly outside
    right: 0,
    width: 25,
    height: 25,
    backgroundColor: "#7b57ef",
    borderRadius: 12.5, // Half the width/height for perfect circle
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "white",
    zIndex: 10, // Ensure it sits on top
  },
  addStoryText: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
  },
  storyName: {
    textAlign: "center",
    fontSize: 12,
    color: "#555",
    fontFamily: "Montserrat_600SemiBold",
    maxWidth: 75,
  },
});

export default StoryCircle;
