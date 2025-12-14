import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Modal,
  Animated,
  BackHandler,
  ActivityIndicator,
  Dimensions,
  SafeAreaView,
  StatusBar, // Import StatusBar
  Platform, // Import Platform to handle platform-specific behavior
} from "react-native";
import { Entypo, MaterialIcons, AntDesign } from "@expo/vector-icons";
import { useUserContext } from "../../context/UserContext";
import { signOut } from "aws-amplify/auth";
import { router } from "expo-router";

const SideModal = ({ isVisible, onClose }) => {
  const screenWidth = Dimensions.get("window").width;
  const slideAnim = useRef(new Animated.Value(-screenWidth)).current;
  const [showModal, setShowModal] = useState(isVisible);
  const { user, clearUser } = useUserContext();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      await signOut({ global: true });
    } catch (error) {
      console.error("Error signing out: ", error);
    } finally {
      clearUser();
      setIsSigningOut(false);
    }
  }

  // Handle showing and hiding modal with animation
  useEffect(() => {
    if (isVisible) {
      setShowModal(true);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 350,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -screenWidth,
        duration: 200,
        useNativeDriver: true,
      }).start(() => setShowModal(false));
    }
  }, [isVisible]);

  // Back button handler
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (isVisible) {
          onClose();
          return true;
        }
        return false;
      }
    );

    return () => backHandler.remove();
  }, [isVisible, onClose]);

  const profileImage = user.mediaUrl;
  const userEmail = user.email;

  return (
    <Modal
      visible={showModal}
      transparent={true}
      animationType="none"
      onRequestClose={onClose}
    >
      {/* Full-Screen Loading Spinner */}
      {isSigningOut && (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.7)",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
          }}
        >
          <ActivityIndicator size="large" color="#ffffff" />
        </View>
      )}

      {/* Overlay */}
      <TouchableOpacity
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.5)",
        }}
        activeOpacity={1}
        onPress={onClose}
      >
        {/* Prevent closing when touching the modal content */}
        <Animated.View
          style={{
            width: "80%",
            height: Platform.OS === "ios" ? "96%" : "100%",
            backgroundColor: "white",
            transform: [{ translateX: slideAnim }],
            marginTop: Platform.OS === "ios" ? 60 : 0, // Add marginTop for iOS
          }}
          onStartShouldSetResponder={() => true}
        >
          {/* Use SafeAreaView to avoid overlapping the status bar */}
          <SafeAreaView style={{ flex: 1 }}>
            {/* Close Button */}
            <TouchableOpacity
              style={{ position: "absolute", top: 16, right: 16, zIndex: 10 }}
              onPress={onClose}
            >
              <Entypo name="cross" size={30} color="#7b57ef" />
            </TouchableOpacity>

            {/* Modal Content */}
            <View style={{ padding: 16, flex: 1 }}>
              {/* Profile Section */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 32,
                  marginTop: 32,
                }}
              >
                <Image
                  source={{ uri: profileImage }}
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 32,
                    marginRight: 16,
                  }}
                />
                <View>
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: "bold",
                      fontFamily: "Montserrat_500Medium",
                    }}
                  >
                    {user.first_name + " " + user.last_name}
                  </Text>
                  <Text
                    style={{
                      color: "#888",
                      fontFamily: "Montserrat_500Medium",
                    }}
                  >
                    {userEmail}
                  </Text>
                </View>
              </View>

              {/* Menu Options */}
              <TouchableOpacity
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 24,
                }}
                onPress={() => router.push("/pages/protected/profile")}
              >
                <MaterialIcons
                  name="person-outline"
                  size={24}
                  color="#7b57ef"
                />
                <Text style={{ marginLeft: 16, fontSize: 16 }}>My Profile</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 24,
                }}
                onPress={() => {
                  /* Navigate to Groups */
                }}
              >
                <MaterialIcons name="group" size={24} color="#7b57ef" />
                <Text
                  style={{
                    marginLeft: 16,
                    fontSize: 16,
                    fontFamily: "Montserrat_500Medium",
                  }}
                >
                  Groups
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 24,
                }}
                onPress={() => {
                  /* Navigate to Settings */
                }}
              >
                <MaterialIcons name="settings" size={24} color="#7b57ef" />
                <Text
                  style={{
                    fontFamily: "Montserrat_500Medium",
                    marginLeft: 16,
                    fontSize: 16,
                  }}
                >
                  Settings
                </Text>
              </TouchableOpacity>

              {/* Logout Button */}
              <TouchableOpacity
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#7b57ef",
                  borderRadius: 8,
                  padding: 12,
                  marginTop: "auto",
                }}
                onPress={() => {
                  handleSignOut();
                }}
              >
                <AntDesign name="logout" size={24} color="white" />
                <Text
                  style={{
                    fontFamily: "Montserrat_500Medium",
                    marginLeft: 16,
                    fontSize: 16,
                    color: "white",
                  }}
                >
                  Logout
                </Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </Animated.View>
      </TouchableOpacity>

      {/* Adjust StatusBar for iOS */}
      {Platform.OS === "ios" && (
        <StatusBar
          barStyle="dark-content"
          backgroundColor="transparent"
          translucent
        />
      )}
    </Modal>
  );
};

export default SideModal;
