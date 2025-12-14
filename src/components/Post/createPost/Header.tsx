import React from "react";
import { View, Text, TouchableOpacity, SafeAreaView } from "react-native";
import { AntDesign } from "@expo/vector-icons";

interface ModalHeaderProps {
  onClose: () => void;
  canPost: boolean;
  isLoading: boolean;
  onPost: () => void;
}

const ModalHeader: React.FC<ModalHeaderProps> = ({
  onClose,
  canPost,
  isLoading,
  onPost,
}) => {
  return (
    <SafeAreaView>
      <View className="border-b border-gray-200">
        <View className="flex-row items-center justify-between px-4 py-2">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={onClose} className="p-2">
              <AntDesign name="arrowleft" size={24} color="black" />
            </TouchableOpacity>
            <Text
              className="text-xl ml-4"
              style={{
                fontFamily: "Montserrat_600SemiBold",
              }}
            >
              Create post
            </Text>
          </View>
          <TouchableOpacity
            className={`py-2 px-4 rounded-md ${
              canPost ? "bg-blue-500" : "bg-gray-200"
            }`}
            disabled={!canPost || isLoading}
            onPress={onPost}
          >
            <Text
              className={`${canPost ? "text-white" : "text-gray-400"}`}
              style={{
                fontFamily: "Montserrat_600SemiBold",
              }}
            >
              Post
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default ModalHeader;
