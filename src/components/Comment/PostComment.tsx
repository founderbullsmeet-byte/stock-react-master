import { useUserContext } from "../../context/UserContext";
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  Dimensions,
  ActivityIndicator,
  Image,
  SafeAreaView,
  RefreshControl, // Added RefreshControl
} from "react-native";
import Icon from "react-native-vector-icons/Feather";
import { Comment } from "./Comment";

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

interface CommentModalProps {
  visible: boolean;
  onClose: () => void;
  postData: string;
}

const SCREEN_HEIGHT = Dimensions.get("window").height;

const CommentModal: React.FC<CommentModalProps> = ({
  visible,
  onClose,
  postData,
}) => {
  const { user } = useUserContext();
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState<CommentData[] | null>([]);
  const [replyTo, setReplyTo] = useState<{
    parentId: string;
    userName: string;
    addNewReply?: (reply: CommentData) => void;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false); // Added refreshing state
  const inputRef = useRef<TextInput>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  const handleReply = (
    parentId: string,
    userName: string,
    addNewReply: (reply: CommentData) => void
  ) => {
    setReplyTo({ parentId, userName, addNewReply });
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const fetchComments = async () => {
    try {
      setRefreshing(true); // Set refreshing to true when fetching comments
      setComments(null);
      setIsLoading(true);
      setError(null);
      const response = await fetch(
        `https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/comments?entity_id=${postData}`,
        {
          headers: {
            "Content-Type": "application/json",
            "X-Jwt-Token": "",
          },
        }
      );

      if (!response.ok) throw new Error("Failed to fetch comments");

      const data: ApiResponse = await response.json();

      if (data.base_response.status === "Success" && data.comments) {
        const filteredComments = data.comments.filter(
          (comment) => comment.type === "POST"
        );
        filteredComments.reverse();
        setComments(filteredComments);
        console.log("Comments fetched:", filteredComments);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
      setRefreshing(false); // Set refreshing to false after fetching comments
    }
  };

  const submitComment = async (tempId: string) => {
    try {
      const response = await fetch(
        "https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/comment/",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "X-Jwt-Token": "",
          },
          body: JSON.stringify({
            user_id: user.user_id,
            entity_id: replyTo ? replyTo.parentId : postData,
            parent_entity_id: postData,
            type: replyTo ? "COMMENT" : "POST",
            description: comment.trim(),
          }),
        }
      );

      if (!response.ok) throw new Error("Failed to submit comment");

      const data = await response.json();
      if (data.base_response.status === "Success") {
        const updatedComment: CommentData = {
          comment_id: data.comments[0].comment_id,
          entity_id: replyTo ? replyTo.parentId : postData,
          like_count: 0,
          type: replyTo ? "COMMENT" : "POST",
          description: comment.trim(),
          created_at: new Date().toISOString(),
          comment_user_data: {
            user_id: user.user_id,
            first_name: user.first_name,
            middle_name: user.middle_name || "",
            last_name: user.last_name,
          },
        };

        if (replyTo?.addNewReply) {
          replyTo.addNewReply(updatedComment);
        } else {
          setComments((prevComments) =>
            prevComments.map((c) =>
              c.comment_id === tempId ? updatedComment : c
            )
          );
        }
      } else {
        throw new Error(
          data.base_response.error_msg || "Failed to submit comment"
        );
      }
    } catch (error) {
      if (replyTo?.addNewReply) {
        replyTo.addNewReply({} as CommentData);
      } else {
        setComments((prevComments) =>
          prevComments.filter((c) => c.comment_id !== tempId)
        );
      }
      console.error("Error submitting comment:", error);
    }
  };

  const handleSubmitComment = () => {
    if (comment.trim()) {
      const tempId = `temp-${Date.now()}`;
      const newComment: CommentData = {
        comment_id: tempId,
        entity_id: replyTo ? replyTo.parentId : postData,
        like_count: 0,
        type: replyTo ? "COMMENT" : "POST",
        description: comment.trim(),
        created_at: new Date().toISOString(),
        comment_user_data: {
          user_id: user.user_id,
          first_name: "You",
          middle_name: "",
          last_name: "",
        },
      };

      if (!replyTo?.addNewReply) {
        setComments((prev) => [...(prev || []), newComment]); // Ensure prev is always an array
      }

      setComment("");
      setReplyTo(null);
      submitComment(tempId);
    }
  };

  useEffect(() => {
    if (visible && postData) {
      fetchComments();
    }
  }, [visible, postData]);

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, fadeAnim, slideAnim]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: SCREEN_HEIGHT,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => onClose());
  };

  const EmptyCommentsState = () => (
    <View className="flex-1 justify-center items-center p-8">
      <Icon name="message-circle" size={48} color="#9CA3AF" />
      <Text className="text-gray-600 text-lg font-medium mt-4">
        No comments yet
      </Text>
      <Text className="text-gray-500 text-center mt-2">
        Be the first one to share your thoughts!
      </Text>
    </View>
  );

  return (
    <Modal visible={visible} transparent={true} onRequestClose={handleClose}>
      <SafeAreaView className="flex-1 bg-white">
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
          className="flex-1 bg-white"
        >
          <View className="flex-row justify-between items-center p-4 border-b border-gray-200 bg-white">
            <View className="flex-row items-center">
              <TouchableOpacity onPress={handleClose} className="mr-4">
                <Icon name="chevron-down" size={24} color="#4B5563" />
              </TouchableOpacity>
              <Text className="text-xl font-semibold">Comments</Text>
            </View>
          </View>

          <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={fetchComments} // Call fetchComments when refreshing
                colors={["#0084FF"]} // Customize the loading indicator color
                tintColor="#0084FF" // Customize the loading indicator color
              />
            }
          >
            {isLoading ? (
              <View className="flex-1 justify-center items-center p-4"></View>
            ) : error ? (
              <View className="flex-1 justify-center items-center p-4">
                <Text className="text-red-500">{error}</Text>
                <TouchableOpacity
                  onPress={fetchComments}
                  className="mt-2 p-2 bg-gray-100 rounded-lg"
                >
                  <Text>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : !comments ? (
              <EmptyCommentsState />
            ) : (
              comments?.map((comment) => (
                <Comment
                  key={comment.comment_id}
                  comment={comment}
                  onReply={handleReply}
                  postData={postData}
                />
              ))
            )}
          </ScrollView>

          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            className="border-t border-gray-200"
            keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
          >
            <View className="p-4 bg-white">
              <View className="flex-row items-center">
                <Image
                  source={{ uri: user.mediaUrl }}
                  className="w-12 h-12 rounded-2xl mr-3"
                  resizeMode="contain"
                />
                <View className="flex-1 bg-gray-100 rounded-full flex-row items-center">
                  <TextInput
                    ref={inputRef}
                    className="flex-1 py-2 px-4"
                    placeholder={
                      replyTo
                        ? `Replying to ${replyTo.userName}...`
                        : "Write a comment..."
                    }
                    value={comment}
                    onChangeText={setComment}
                    enterKeyHint="send"
                    onSubmitEditing={handleSubmitComment} // Trigger function when enter is pressed
                  />

                  {replyTo && (
                    <TouchableOpacity
                      onPress={() => setReplyTo(null)}
                      className="px-2"
                    >
                      <Icon name="x" size={20} color="#9CA3AF" />
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    onPress={handleSubmitComment}
                    disabled={!comment.trim()}
                    className="pr-3"
                  >
                    <Icon
                      name="send"
                      size={30}
                      color={comment.trim() ? "#3B82F6" : "#9CA3AF"}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Animated.View>
      </SafeAreaView>
    </Modal>
  );
};

export default CommentModal;
