import React, { memo } from "react";
import { View, TextInput, Image, TouchableOpacity } from "react-native";
import { useUserContext } from "../../../context/UserContext";

type HeaderProps = {
  mediaUrl: string | null;
  onOpenModal: () => void;
};

export const Header = memo(({ mediaUrl, onOpenModal }: HeaderProps) => {
  const { user } = useUserContext();
  const PlaceHolderText = "What's in your mind" + " " + user.first_name + " ?";
  return (
    <View
      className="my-4 mx-6"
      style={{
        backgroundColor: "white", // Add solid background color
        shadowColor: "rgba(0, 0, 0, 0.8)",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 5,
        borderRadius: 16,
      }}
    >
      <View
        className="flex-row items-center bg-white p-2.5"
        style={{
          borderRadius: 16,
          backgroundColor: "white", // Ensure consistent background
        }}
      >
        {mediaUrl && (
          <Image
            source={{ uri: mediaUrl }}
            className="w-12 h-12 rounded-2xl mr-3"
            resizeMode="contain"
          />
        )}
        <TouchableOpacity
          onPress={() => {
            console.log("TouchableOpacity pressed on iOS");
            onOpenModal && onOpenModal();
          }}
          hitSlop={{ top: 50, bottom: 50, left: 50, right: 50 }} // Increased touch area
          style={{ flex: 1 }}
        >
          <View style={{ flex: 1 }}>
            <TextInput
              placeholder={PlaceHolderText}
              style={{
                flex: 1,
                fontSize: 19,
                paddingLeft: 15,
                fontFamily: "Montserrat_500Medium",
                letterSpacing: -1,
              }}
              placeholderTextColor="#969997"
              editable={false}
              pointerEvents="none" // Disable direct input interactions
            />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
});
