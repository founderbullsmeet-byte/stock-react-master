import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, Image, Pressable } from "react-native";
import { fetchMediaData } from "../../../action/action";

interface PostEngagementProps {
  likeCount: number;
  commentCount: number;
  isLiked: boolean;
  onLikePress: () => void;
  onCommentPress: () => void;
  postId: string;
}

interface LikeUser {
  like_id: string;
  entity_id: string;
  like_user_data: {
    user_id: string;
    first_name: string;
    last_name: string;
  };
}

const PostEngagement: React.FC<PostEngagementProps> = ({
  likeCount,
  commentCount,
  isLiked,
  onLikePress,
  onCommentPress,
  postId,
}) => {
  const [likeUsers, setLikeUsers] = useState<LikeUser[]>([]);
  const [avatars, setAvatars] = useState<{ [key: string]: string | null }>({});

  useEffect(() => {
    const fetchLikeUsers = async () => {
      try {
        const response = await fetch(
          `https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/likes?entity_id=${postId}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        const data = await response.json();
        if (data.likes) {
          // Get the first 2 likes only
          const firstTwoLikes = data.likes.slice(0, 2);
          setLikeUsers(firstTwoLikes);

          // Fetch avatars for the first two users
          const avatarPromises = firstTwoLikes.map(async (like: LikeUser) => {
            const avatarUrl = await fetchMediaData(
              like.like_user_data.user_id,
              "User"
            );
            return { userId: like.like_user_data.user_id, avatarUrl };
          });

          const avatarResults = await Promise.all(avatarPromises);
          const avatarMap = avatarResults.reduce(
            (acc, { userId, avatarUrl }) => {
              acc[userId] = avatarUrl;
              return acc;
            },
            {} as { [key: string]: string | null }
          );

          setAvatars(avatarMap);
        }
      } catch (error) {
        console.error("Error fetching like users:", error);
      }
    };

    if (likeCount > 0) {
      fetchLikeUsers();
    }
  }, [postId, likeCount]);

  const renderLikeImages = () => {
    if (likeCount === 0) return null;

    return (
      <View className="flex-row">
        {likeUsers.map((user, index) => {
          const avatarUrl = avatars[user.like_user_data.user_id];
          const initials = `${user.like_user_data.first_name[0]}${user.like_user_data.last_name[0]}`;

          return (
            <View
              key={user.like_id}
              className="w-6 h-6 rounded-full overflow-hidden"
              style={{ marginLeft: index > 0 ? -8 : 0 }}
            >
              {avatarUrl ? (
                <Image
                  source={{ uri: avatarUrl }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              ) : (
                <View className="w-full h-full bg-gray-200 items-center justify-center">
                  <Text className="text-gray-500 text-xs">{initials}</Text>
                </View>
              )}
            </View>
          );
        })}
      </View>
    );
  };

  const getLikeText = () => {
    if (likeCount === 0) return "Be the first to like this";

    const firstUser = likeUsers[0]?.like_user_data;
    if (!firstUser) return `${likeCount} ${likeCount === 1 ? "like" : "likes"}`;

    if (isLiked) {
      return likeCount > 1
        ? `Liked by you and ${likeCount - 1} others`
        : "Liked by you";
    }

    const firstName = firstUser.first_name;
    if (likeCount === 1) return `Liked by ${firstName}`;
    return `Liked by ${firstName} and ${likeCount - 1} others`;
  };

  return (
    <View className="flex-row justify-between items-center px-4 py-3">
      <Pressable
        className="flex-row items-center"
        onPress={likeCount ? onLikePress : undefined}
      >
        {renderLikeImages()}
        <Text
          className="ml-2 text-base text-gray-700"
          style={{
            fontFamily: "Montserrat_500Medium",
          }}
        >
          {getLikeText()}
        </Text>
      </Pressable>
      <Pressable onPress={commentCount ? onCommentPress : undefined}>
        <Text
          className="text-base text-gray-700"
          style={{
            fontFamily: "Montserrat_500Medium",
          }}
        >
          {!commentCount ? <Text>No</Text> : commentCount} Comments
        </Text>
      </Pressable>
    </View>
  );
};

export default PostEngagement;
