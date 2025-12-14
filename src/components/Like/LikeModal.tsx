import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  Image,
} from "react-native";
import AntDesign from "@expo/vector-icons/AntDesign";
import { fetchMediaData } from "../../action/action";
import { useUserContext } from "../../context/UserContext";
import { router } from "expo-router";

interface LikeModalProps {
  visible: boolean;
  onClose: () => void;
  postId: string;
}

interface LikeUser {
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

const LikeModal: React.FC<LikeModalProps> = ({ visible, onClose, postId }) => {
  const { user } = useUserContext();
  const [likes, setLikes] = useState<LikeUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [avatars, setAvatars] = useState<{ [key: string]: string | null }>({});

  const handleProfilePress = (userData: any) => {
    if (userData.user_id === user.user_id) {
      router.push("/pages/protected/profile");
    } else {
      router.push({
        pathname: `/pages/protected/Userprofile/${userData.user_id}`,
        params: {
          userId: userData.user_id,
          userAvatar: avatars[userData.user_id],
        },
      });
    }
  };

  useEffect(() => {
    const fetchLikes = async () => {
      if (!visible) return;
      setIsLoading(true);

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
          setLikes(data.likes);

          const avatarPromises = data.likes.map(async (like: LikeUser) => {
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
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching likes:", error);
        setIsLoading(false);
      }
    };

    fetchLikes();
  }, [postId, visible]);

  const renderLikeUser = ({ item }: { item: LikeUser }) => {
    const fullName = `${item.like_user_data.first_name} ${item.like_user_data.last_name}`;
    const initials = `${item.like_user_data.first_name[0]}${item.like_user_data.last_name[0]}`;
    const avatarUrl = avatars[item.like_user_data.user_id];

    return (
      <TouchableOpacity
        className="flex-row items-center py-3 px-4"
        onPress={() =>
          handleProfilePress({
            user_id: item.like_user_data.user_id,
            first_name: item.like_user_data.first_name,
            last_name: item.like_user_data.last_name,
          })
        }
      >
        <View className="w-12 h-12 rounded-full bg-gray-200 items-center justify-center mr-3 overflow-hidden">
          {avatarUrl ? (
            <Image
              source={{ uri: avatarUrl }}
              resizeMode="cover"
              className="w-12 h-12 rounded-full"
            />
          ) : (
            <Text className="text-gray-600 text-lg">{initials}</Text>
          )}
        </View>
        <Text
          className="text-lg text-gray-800"
          style={{ fontFamily: "Montserrat_500Medium" }}
        >
          {fullName}
        </Text>
      </TouchableOpacity>
    );
  };

  const getLikesTitle = () => {
    if (!likes.length) return null;
    return likes.length === 1
      ? `${likes.length} Like`
      : `${likes.length} Likes`;
  };

  return (
    <Modal
      animationType="slide"
      transparent={false}
      visible={visible}
      onRequestClose={onClose}
    >
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
          <TouchableOpacity onPress={onClose} className="p-2">
            <AntDesign name="close" size={24} color="black" />
          </TouchableOpacity>
          <Text
            className="text-xl text-gray-800"
            style={{ fontFamily: "Montserrat_600SemiBold" }}
          >
            {getLikesTitle()}
          </Text>
          <View className="w-10" />
        </View>

        {isLoading ? (
          <View className="flex-1 items-center justify-center">
            <Text
              className="text-gray-500"
              style={{ fontFamily: "Montserrat_500Medium" }}
            >
              Loading likes...
            </Text>
          </View>
        ) : (
          <FlatList
            data={likes}
            renderItem={renderLikeUser}
            keyExtractor={(item) => item.like_id}
            contentContainerStyle={{ paddingBottom: 20 }}
            ListEmptyComponent={() => (
              <View className="flex-1 items-center justify-center mt-10">
                <Text
                  className="text-gray-500 text-lg"
                  style={{ fontFamily: "Montserrat_500Medium" }}
                >
                  No likes yet
                </Text>
              </View>
            )}
          />
        )}
      </SafeAreaView>
    </Modal>
  );
};

export default LikeModal;
