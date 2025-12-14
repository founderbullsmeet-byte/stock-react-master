import React, { memo, useCallback, useEffect, useState } from "react";
import { FlatList, View, StyleSheet, Text } from "react-native";
import StoryViewer from "./StoryViewer";
import StoryCircle from "./StoryCircle";
import { useUserContext } from "../../context/UserContext";
import { useUserStories } from "../../action/query";

const StorySkeleton = () => {
  return (
    <View style={styles.skeletonContainer}>
      {[...Array(5)].map((_, index) => (
        <View key={index} style={styles.skeletonCircle} />
      ))}
    </View>
  );
};

// Group and format stories
const groupAndFormatStories = (
  stories: any[],
  currentUserId: string,
  user: any
) => {
  const formattedStories = stories.flatMap((user) =>
    user.story_list.map((story) => ({
      user_id: user.user_id,
      id: story.story_id,
      name: `${user.first_name} ${user.last_name}`,
      image: "https://example.com/emma.jpg", // Add your image logic
      hasUnseenStory: true, // Add your criteria here
      isYourStory: user.user_id === currentUserId,
    }))
  );

  const groupedByUser = formattedStories.reduce<
    Record<string, (typeof formattedStories)[0][]>
  >((acc, story) => {
    if (!acc[story.user_id]) {
      acc[story.user_id] = [];
    }
    acc[story.user_id].push(story);
    return acc;
  }, {});

  const formattedStoriesWithDummy = Object.entries(groupedByUser).map(
    ([userId, userStories]) => ({
      user_id: userId,
      name: userStories[0].name,
      hasUnseenStory: userStories.some((story) => story.hasUnseenStory),
      isYourStory: userStories[0].isYourStory,
      stories: userStories,
    })
  );

  // Check if the current user's story exists
  const userStoryExists = formattedStoriesWithDummy.some(
    (storyGroup) => storyGroup.user_id === currentUserId
  );

  if (!userStoryExists) {
    // Add a dummy story for the current user
    formattedStoriesWithDummy.unshift({
      user_id: currentUserId,
      name: user.username,
      hasUnseenStory: false,
      isYourStory: true,
      stories: [],
    });
  }

  // Sort to ensure isYourStory is at the front
  formattedStoriesWithDummy.sort(
    (a, b) => (b.isYourStory ? 1 : 0) - (a.isYourStory ? 1 : 0)
  );

  return formattedStoriesWithDummy;
};

export const StorySection = memo(() => {
  const [selectedUserIndex, setSelectedUserIndex] = useState<number | null>(
    null
  );
  const { user } = useUserContext();

  const {
    data: rawStories,
    isLoading: isStoriesLoading,
    refetch,
  } = useUserStories(user.user_id, user.entityType, "STORY");

  const [storiesData, setStoriesData] = useState<any[]>([]);

  useEffect(() => {
    if (rawStories) {
      const formattedStories = groupAndFormatStories(
        rawStories,
        user.user_id,
        user
      );
      setStoriesData(formattedStories);
    }
  }, [rawStories, user.user_id, user]);

  const handleRefreshStories = useCallback(() => {
    console.log("Refreshing");
    refetch();
  }, [refetch]);

  const getAllStories = () => {
    if (selectedUserIndex === null) return [];
    return storiesData[selectedUserIndex].stories
      ? storiesData[selectedUserIndex].stories
      : [];
  };

  const handleStoriesUpdate = (updatedStories: any[]) => {
    if (selectedUserIndex !== null) {
      const updatedStoriesData = [...storiesData];
      updatedStoriesData[selectedUserIndex].stories = updatedStories;

      // If no stories left for this user, reset selection
      if (updatedStories.length === 0) {
        setSelectedUserIndex(null);
      }

      setStoriesData(updatedStoriesData);
    }
  };

  const isMyStory = () => {
    if (selectedUserIndex === null) return false;
    return storiesData[selectedUserIndex].stories[0]
      ? storiesData[selectedUserIndex].stories[0].isYourStory
      : true;
  };

  return (
    <View>
      {isStoriesLoading ? (
        <StorySkeleton />
      ) : (
        <FlatList
          horizontal
          data={storiesData}
          keyExtractor={(item) => item.user_id}
          renderItem={({ item, index }) => (
            <StoryCircle
              story={item}
              onPress={() => setSelectedUserIndex(index)}
              onStoriesRefresh={handleRefreshStories}
            />
          )}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.flatListContent}
        />
      )}
      {selectedUserIndex !== null &&
      storiesData[selectedUserIndex].stories.length ? (
        <StoryViewer
          visible={true}
          onClose={() => setSelectedUserIndex(null)}
          stories={getAllStories()}
          initialStoryIndex={0}
          isYourStory={isMyStory()}
          onStoriesUpdate={handleStoriesUpdate}
          userId={user.user_id}
        />
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  skeletonContainer: {
    flexDirection: "row",
    paddingHorizontal: 15,
    marginBottom: 10,
  },
  skeletonCircle: {
    width: 70,
    height: 70,
    borderRadius: 40,
    backgroundColor: "#e0e0e0",
    marginRight: 10,
  },
  flatListContent: {
    paddingLeft: 23,
    marginBottom: 10,
  },
});

export default StorySection;
