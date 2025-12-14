import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Platform,
} from "react-native";
import {
  MaterialIcons,
  FontAwesome,
  Ionicons,
  Feather,
  MaterialCommunityIcons,
} from "@expo/vector-icons";

interface OptionsPanelProps {
  isInputFocused: boolean;
  keyboardHeight: number;
  isLoading: boolean;
  onImageSelection: () => void;
  postText: string;
}

const OptionsPanel: React.FC<OptionsPanelProps> = ({
  isInputFocused,
  keyboardHeight,
  isLoading,
  postText,
  onImageSelection,
}) => {
  const options = [
    {
      id: "1",
      icon: <MaterialIcons name="photo-library" size={26} color="#4CAF50" />,
      label: "Photo/video",
      onPress: onImageSelection,
    },
    {
      id: "2",
      icon: <FontAwesome name="user-plus" size={26} color="#2196F3" />,
      label: "Tag people",
      onPress: () => {},
    },
    {
      id: "3",
      icon: <MaterialIcons name="emoji-emotions" size={26} color="#FFC107" />,
      label: "Feeling/activity",
      onPress: () => {},
    },
    {
      id: "4",
      icon: <Ionicons name="location-sharp" size={26} color="#FF5722" />,
      label: "Check in",
      onPress: () => {},
    },
    {
      id: "5",
      icon: <Feather name="video" size={26} color="#E91E63" />,
      label: "Live video",
      onPress: () => {},
    },
    {
      id: "6",
      icon: (
        <MaterialCommunityIcons
          name="format-color-fill"
          size={26}
          color="#9C27B0"
        />
      ),
      label: "Background color",
      onPress: () => {},
    },
    {
      id: "7",
      icon: <MaterialIcons name="camera-alt" size={26} color="#03A9F4" />,
      label: "Camera",
      onPress: () => {},
    },
    {
      id: "8",
      icon: <MaterialIcons name="gif" size={26} color="#00BCD4" />,
      label: "GIF",
      onPress: () => {},
    },
    {
      id: "9",
      icon: <MaterialIcons name="event" size={26} color="#3F51B5" />,
      label: "Life event",
      onPress: () => {},
    },
  ];

  const renderOption = ({ id, icon, label, onPress }) => (
    <TouchableOpacity
      key={id}
      onPress={onPress}
      className={`flex-row items-center p-3 ${
        isInputFocused || postText
          ? "px-8"
          : "px-4 py-4 border-b border-gray-100 flex-1"
      }`}
      disabled={isLoading}
    >
      {icon}
      {!isInputFocused && !postText && (
        <Text
          className="text-base text-gray-700 ml-3"
          style={{
            fontFamily: "Montserrat_600SemiBold",
          }}
        >
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );

  return (
    <View
      className="border-t border-gray-200"
      style={
        Platform.OS === "ios"
          ? {
              position: "absolute",
              bottom: keyboardHeight,
              left: 0,
              right: 0,
              backgroundColor: "white",
            }
          : undefined
      }
    >
      {isInputFocused || postText ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="py-3"
        >
          {options.map((option) => renderOption(option))}
        </ScrollView>
      ) : (
        <ScrollView>{options.map((option) => renderOption(option))}</ScrollView>
      )}
    </View>
  );
};

export default OptionsPanel;
