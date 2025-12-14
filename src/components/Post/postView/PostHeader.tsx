import React, { useState, useEffect } from "react";
import { View, Text, Image, TouchableOpacity, Alert } from "react-native";
import { PostUserData } from "../../../utils/types";
import Entypo from "@expo/vector-icons/Entypo";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useUserContext } from "../../../context/UserContext";
import { router } from "expo-router";
import { fetchMediaData } from "../../../action/action";
import axios from "axios";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import PostOptionsMenu from "./PostOptionsMenu";
import { Post } from "../../../utils/types";

interface PostHeaderProps {
  userData: PostUserData;
  UserAvatar: string;
  createdAt: string;
  onImageError: () => void;
  formatTimeAgo: (date: string) => string;
  isOwnPost: boolean;
  postId: string;
  onPostDeleted?: () => void;
  postList?: Post[];
  setPostList: React.Dispatch<React.SetStateAction<Post[]>>;
  description: string;
  imageUrls: string[];
  onRefresh?: () => void;
}

const capitalize = (word: string): string =>
  word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();

const PostHeader: React.FC<PostHeaderProps> = ({
  userData,
  UserAvatar,
  createdAt,
  onImageError,
  formatTimeAgo,
  isOwnPost,
  postId,
  onPostDeleted,
  postList,
  setPostList,
  description,
  imageUrls,
  onRefresh,
}) => {
  const firstName = capitalize(userData.first_name);
  const lastName = capitalize(userData.last_name);
  const { user } = useUserContext();

  const [selectedUserData, setSelectedUserData] = useState(null);
  const [fetchedAvatar, setFetchedAvatar] = useState<string | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isFollowLoading, setIsFollowLoading] = useState(false);
  const [isOptionsMenuVisible, setIsOptionsMenuVisible] = useState(false);

  useEffect(() => {
    if (!isOwnPost) {
      const fetchAvatar = async () => {
        const avatarUrl = await fetchMediaData(userData.user_id, "USER");
        setFetchedAvatar(avatarUrl);
      };
      fetchAvatar();
      checkFollowStatus();
    }
  }, [isOwnPost, userData.user_id]);

  const checkFollowStatus = async () => {
    if (!userData?.user_id || !user.user_id) return;

    try {
      const response = await axios.get(
        `https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/followings/USER/${user.user_id}/`
      );

      const isAlreadyFollowing = response.data.follows?.some(
        (follow: { following_id: string; is_followed: boolean }) =>
          follow.following_id === userData.user_id &&
          follow.is_followed === true
      );

      setIsFollowing(!!isAlreadyFollowing);
    } catch (error) {
      console.error("Failed to check follow status:", error);
    }
  };

  const handleFollowToggle = async () => {
    if (!userData?.user_id || !user.user_id) return;

    setIsFollowLoading(true);
    try {
      await axios.put(
        "https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/follow/",
        {
          follower_id: user.user_id,
          following_id: userData.user_id,
          is_followed: !isFollowing,
          type: "USER",
        }
      );

      setIsFollowing(!isFollowing);
    } catch (error) {
      console.error("Failed to toggle follow status:", error);
      Alert.alert("Error", "Failed to update follow status. Please try again.");
    } finally {
      setIsFollowLoading(false);
    }
  };

  const handleProfilePress = (userData: PostUserData) => {
    if (userData.user_id === user.user_id) {
      router.push("/pages/protected/profile");
    } else {
      router.push({
        pathname: `/pages/protected/Userprofile/${userData.user_id}`,
        params: {
          userId: userData.user_id,
          userAvatar: fetchedAvatar || UserAvatar,
        },
      });
    }
  };

  return (
    <View className="flex-row justify-between items-center px-5 pt-4 mb-3">
      <TouchableOpacity
        className="flex-row items-center space-x-3"
        onPress={() => handleProfilePress(userData)}
      >
        <View className="w-14 h-14 rounded-full bg-purple-200 overflow-hidden">
          {!isOwnPost && fetchedAvatar ? (
            <Image
              source={{ uri: fetchedAvatar }}
              resizeMode="contain"
              className="w-14 h-14 rounded-full bg-white"
              onError={onImageError}
            />
          ) : !UserAvatar ? (
            <View className="w-14 h-14 rounded-full bg-gray-200 items-center justify-center">
              <Text
                className="text-gray-500 text-sm"
                style={{ fontFamily: "Montserrat_500Medium" }}
              >
                {`${firstName[0]}${lastName[0]}`}
              </Text>
            </View>
          ) : (
            <Image
              source={{ uri: UserAvatar }}
              resizeMode="contain"
              className="w-14 h-14 rounded-full bg-white"
              onError={onImageError}
            />
          )}
        </View>

        <View className="ml-3 flex">
          <Text
            className="text-gray-700"
            style={{
              fontFamily: "Montserrat_500Medium",
              letterSpacing: -0.5,
              fontSize: 18,
            }}
          >
            {`${firstName} ${lastName}`}
          </Text>
          <Text
            className="text-sm text-gray-400 -ml-2"
            style={{ fontFamily: "Montserrat_500Medium", letterSpacing: -0.5 }}
          >
            <Entypo name="dot-single" size={13} color="#b0ada5" />
            {formatTimeAgo(createdAt)}
          </Text>
        </View>
      </TouchableOpacity>

      <View className="flex-row items-center">
        {!isOwnPost && !isFollowing && (
          <TouchableOpacity
            className="flex-row items-center gap-1 px-3 py-1.5 rounded-full bg-purple-50 mr-2"
            onPress={handleFollowToggle}
            disabled={isFollowLoading}
          >
            <Ionicons name="person-add-outline" size={16} color="#8262da" />
            <Text
              className="font-semibold text-custom-violet"
              style={{ fontFamily: "Montserrat_600SemiBold" }}
            >
              {isFollowLoading ? "Loading..." : "Follow"}
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          onPress={() => setIsOptionsMenuVisible(true)}
          className="p-1"
        >
          <MaterialCommunityIcons name="dots-vertical" size={24} color="#666" />
        </TouchableOpacity>
      </View>

      <PostOptionsMenu
        description={description}
        visible={isOptionsMenuVisible}
        onClose={() => setIsOptionsMenuVisible(false)}
        postId={postId}
        isOwnPost={isOwnPost}
        isFollowing={isFollowing}
        onFollowToggle={handleFollowToggle}
        onPostDeleted={onPostDeleted}
        postList={postList}
        setPostList={setPostList}
        imageUrls={imageUrls}
        onRefresh={onRefresh}
      />
    </View>
  );
};

export default PostHeader;
