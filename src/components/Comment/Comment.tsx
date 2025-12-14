import { useUserContext } from "../../context/UserContext";
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import AntDesign from "@expo/vector-icons/AntDesign";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { fetchMediaData } from "../../action/action";

import { router } from "expo-router";

interface CommentProps {
  comment: CommentData;
  level?: number;
  postData?: string;
  onReply: (
    commentId: string,
    userName: string,
    addNewReply: (reply: CommentData) => void
  ) => void;
}

export interface UserData {
  first_name: string;
  last_name: string;
  middle_name: string;
  user_id: string;
}

export interface CommentData {
  comment_id: string;
  comment_user_data: UserData;
  created_at: string;
  description: string;
  entity_id: string;
  like_count: number;
  type: "POST" | "COMMENT";
}

export interface ApiResponse {
  comments: CommentData[];
  base_response: {
    status: string;
    error_code: string;
    error_msg: string;
  };
}

const INDENTATION_WIDTH = 60;

const formatTimeAgo = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
  return `${Math.floor(diffInSeconds / 86400)}d`;
};

export const Comment: React.FC<CommentProps> = ({
  comment,
  level = 0,
  onReply,
  postData,
}) => {
  const { user } = useUserContext();
  const [isExpanded, setIsExpanded] = useState(false);
  const [subComments, setSubComments] = useState<CommentData[]>([]);
  const [isLoadingReplies, setIsLoadingReplies] = useState(false);
  const [likesCount, setLikesCount] = useState(comment.like_count);
  const [isLiked, setIsLiked] = useState(false);
  const [isLikeLoading, setIsLikeLoading] = useState(false);
  const [Profile, setProfile] = useState<string>("");
  const [fetchedAvatar, setFetchedAvatar] = useState<string | null>(null);

  const handleProfilePress = (userId: string) => {
    if (userId === user.user_id) {
      router.push("/pages/protected/profile");
    } else {
      router.push({
        pathname: `/pages/protected/Userprofile/${userId}`,
        params: {
          userId: userId,
          userAvatar: userId === user.user_id ? user.mediaUrl : Profile,
        },
      });
    }
  };

  const fetchSubComments = async () => {
    try {
      setIsLoadingReplies(true);
      const response = await fetch(
        `https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/comments?entity_id=${comment.comment_id}`,
        {
          headers: {
            "Content-Type": "application/json",
            "X-Jwt-Token": "",
          },
        }
      );

      if (!response.ok) throw new Error("Failed to fetch replies");
      const profilePic = await fetchMediaData(
        comment.comment_user_data.user_id,
        "USER"
      );
      if (profilePic !== null) {
        setProfile(profilePic);
      }
      const data: ApiResponse = await response.json();
      if (data.base_response.status === "Success" && data.comments) {
        const filteredComments = data.comments.filter(
          (comment) => comment.type === "COMMENT"
        );
        filteredComments.reverse();
        setSubComments(filteredComments);
      }
    } catch (error) {
      console.error("Error fetching replies:", error);
    } finally {
      setIsLoadingReplies(false);
    }
  };

  const checkLikeStatus = async () => {
    try {
      const response = await fetch(
        `https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/likes?entity_id=${comment.comment_id}`,
        {
          headers: {
            "Content-Type": "application/json",
            "X-Jwt-Token": "",
          },
        }
      );

      if (!response.ok) throw new Error("Failed to fetch likes");

      const data = await response.json();
      const userLike = data.likes?.find(
        (like: any) => like.like_user_data.user_id === user.user_id
      );
      setIsLiked(!!userLike);
      setLikesCount(data.likes?.length || 0);
    } catch (error) {
      console.error("Error checking like status:", error);
    }
  };

  const handleLike = async () => {
    if (isLikeLoading) return;

    try {
      setIsLikeLoading(true);
      const response = await fetch(
        "https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/like/",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "X-Jwt-Token": "",
          },
          body: JSON.stringify({
            user_id: user.user_id,
            entity_id: comment.comment_id,
            parent_entity_id: postData || "",
            type: "COMMENT",
          }),
        }
      );

      if (!response.ok) throw new Error("Failed to like comment");

      setIsLiked(!isLiked);
      setLikesCount((prev) => (isLiked ? prev - 1 : prev + 1));
    } catch (error) {
      console.error("Error liking comment:", error);
    } finally {
      setIsLikeLoading(false);
    }
  };

  const addNewReply = (newReply: CommentData) => {
    setSubComments((prevComments) => [newReply, ...prevComments]);
    setIsExpanded(true);
  };

  useEffect(() => {
    fetchSubComments();
    checkLikeStatus();
  }, []);

  const userName = [
    comment.comment_user_data.first_name,
    comment.comment_user_data.last_name,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <View style={{ marginLeft: level * INDENTATION_WIDTH }}>
      <View className="flex-row px-4 my-4">
        <TouchableOpacity
          className="flex-row items-center space-x-3"
          onPress={() => handleProfilePress(comment.comment_user_data.user_id)}
        >
          <Image
            source={{
              uri:
                comment.comment_user_data.user_id === user.user_id
                  ? user.mediaUrl || ""
                  : Profile || "",
            }}
            className="w-12 h-12 rounded-2xl mr-3"
            resizeMode="contain"
          />
        </TouchableOpacity>
        <View className="max-w-72">
          <View className="bg-gray-100 rounded-2xl p-3 min-w-28">
            <TouchableOpacity
              className="flex-row items-center space-x-3"
              onPress={() =>
                handleProfilePress(comment.comment_user_data.user_id)
              }
            >
              <Text
                className="text-lg"
                style={{
                  fontFamily: "Montserrat_600SemiBold",
                }}
              >
                {comment.comment_user_data.user_id === user.user_id
                  ? "You"
                  : userName}
              </Text>
            </TouchableOpacity>
            <Text
              className="text-gray-600"
              style={{
                fontFamily: "Montserrat_500Medium",
              }}
            >
              {comment.description}
            </Text>
          </View>
          <View className="flex-row items-center mt-1 gap-3">
            <Text
              className="text-gray-500 text-sm"
              style={{
                fontFamily: "Montserrat_500Medium",
              }}
            >
              {formatTimeAgo(comment.created_at)}
            </Text>
            <TouchableOpacity
              onPress={handleLike}
              disabled={isLikeLoading}
              className="flex-row items-center"
            >
              {!isLiked && likesCount === 0 ? (
                <Text
                  className="text-gray-600 text-sm"
                  style={{
                    fontFamily: "Montserrat_500Medium",
                    marginRight: 6,
                  }}
                >
                  Like
                </Text>
              ) : (
                <AntDesign
                  name="heart"
                  size={13}
                  color={isLiked ? "#FF3B30" : "#666"}
                  style={{ marginRight: 6 }}
                />
              )}

              <Text
                className="text-gray-600 text-base"
                style={{
                  fontFamily: "Montserrat_500Medium",
                }}
              >
                {likesCount ? likesCount : null}
              </Text>
            </TouchableOpacity>
            {level === 0 ? (
              <TouchableOpacity
                onPress={() =>
                  onReply(comment.comment_id, userName, addNewReply)
                }
                className="flex-row items-center gap-1"
              >
                <FontAwesome name="reply" size={10} color="gray" />
                <Text
                  className="text-gray-600 text-sm "
                  style={{
                    fontFamily: "Montserrat_500Medium",
                  }}
                >
                  Reply
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </View>

      {subComments.length > 0 && (
        <TouchableOpacity
          onPress={() => setIsExpanded(!isExpanded)}
          className="flex-row items-center ml-10"
        >
          {/* Vertical curved line */}
          <View className="absolute left-[-1px] top-[-32px] z-10 overflow-hidden w-8 h-16">
            <View className="absolute left-0 w-8 h-12 rounded-l-lg border-l-2 border-b-2 border-gray-300" />
          </View>

          <View className="border-2 border-custom-violet rounded-full ml-8">
            <Feather
              name={isExpanded ? "minus" : "plus"}
              size={14}
              color="#7b57ef"
            />
          </View>

          <Text
            className="text-gray-500 text-sm ml-1"
            style={{ fontFamily: "Montserrat_500Medium" }}
          >
            {subComments.length}{" "}
            {subComments.length === 1 ? "reply" : "replies"}
          </Text>
        </TouchableOpacity>
      )}

      {isExpanded && (
        <>
          {isLoadingReplies ? (
            <ActivityIndicator size="small" color="#0084FF" />
          ) : (
            subComments.map((reply) => (
              <Comment
                key={reply.comment_id}
                comment={reply}
                level={level + 1}
                onReply={onReply}
                postData={postData}
              />
            ))
          )}
        </>
      )}
    </View>
  );
};
