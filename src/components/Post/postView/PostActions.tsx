import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import AntDesign from "@expo/vector-icons/AntDesign";
import Entypo from "@expo/vector-icons/Entypo";
import MessageIcon from "../../../../icons/messageIcon";

interface PostActionsProps {
  isLiked: boolean;
  onLikePress: () => void;
  onCommentPress: () => void;
}

const PostActions: React.FC<PostActionsProps> = ({
  isLiked,
  onLikePress,
  onCommentPress,
}) => {
  return (
    <View className="flex-row justify-between items-center px-4  ">
      <View className="flex-row justify-between items-center border-t border-gray-100 w-full py-4">
        <TouchableOpacity
          className="flex-row items-center space-x-2"
          onPress={onLikePress}
        >
          <AntDesign
            name={isLiked ? "like1" : "like2"}
            size={24}
            color={isLiked ? "#7b57ef" : "gray"}
            className="mx-2"
          />
          <Text
            className={
              isLiked ? "text-custom-violet text-xl" : "text-gray-400 text-xl"
            }
            style={{
              fontFamily: "Montserrat_500Medium",
            }}
          >
            Like
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="flex-row items-center space-x-2"
          onPress={onCommentPress}
        >
          <MessageIcon color="gray" />
          <Text
            className="text-gray-400 text-xl mx-1 "
            style={{
              fontFamily: "Montserrat_500Medium",
            }}
          >
            Comment
          </Text>
        </TouchableOpacity>

        <TouchableOpacity className="flex-row items-center space-x-2">
          <Entypo name="share" size={24} color="gray" />
          <Text
            className="text-gray-400 text-xl"
            style={{
              fontFamily: "Montserrat_500Medium",
            }}
          >
            {" "}
            Share
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default PostActions;
