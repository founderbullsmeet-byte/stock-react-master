// In your ProtectedLayout.js file

import {
  Redirect,
  useLocalSearchParams,
  useNavigation,
  usePathname,
} from "expo-router";
import { useAuthenticator } from "@aws-amplify/ui-react-native";
import { Tabs } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import {
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { View, Text } from "react-native";
import { useState, useEffect, createContext, useContext } from "react";
import AntDesign from "@expo/vector-icons/AntDesign";
import { Feather, FontAwesome, Entypo } from "@expo/vector-icons";
import { getCurrentUser, fetchAuthSession } from "aws-amplify/auth";

import MessageIcon from "../../../../../icons/messageIcon";
import ProfileIcon from "../../../../../icons/profileIcon";
import HomeIcon from "../../../../../icons/homeIcon";
import FriendsIcon from "../../../../../icons/friendsIcon";
import SideModal from "../../../../components/sideBar/sideBar";
import { useUserContext } from "../../../../context/UserContext";
import { getUserData, CreateUser } from "../../../../action/action";

// Create a context to communicate with the Home component
export const TabNavigationContext = createContext({
  shouldScrollToTop: false,
  setShouldScrollToTop: (value: boolean) => {},
});

type UserState = {
  userId: string | null;
  email: string | null;
  given_name: string | null;
  family_name: string | null;
  picture: string | null;
};

const CustomHeader = () => {
  const [isModalVisible, setModalVisible] = useState(false);

  const toggleModal = () => {
    setModalVisible(!isModalVisible);
  };

  return (
    <SafeAreaView>
      <View className="flex-row items-center justify-between px-6 py-3 bg-white border-b border-gray-100 shadow-sm">
        <TouchableOpacity
          onPress={toggleModal}
          style={{
            width: 50,
            height: 50,
            zIndex: 1,
            backgroundColor: "white",
            borderRadius: 25,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Entypo name="menu" size={35} color="#7b57ef" />
        </TouchableOpacity>

        <View className="absolute inset-x-0 flex items-center">
          <Text className="text-[#7b57ef] text-2xl font-bold tracking-wider">
            FINBYTE
          </Text>
        </View>

        <View className="flex-row items-center gap-4">
          <TouchableOpacity
            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
            className="relative"
          >
            <Feather name="search" size={24} color="#7b57ef" />
          </TouchableOpacity>
          <TouchableOpacity
            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
            className="relative"
          >
            <FontAwesome name="bell" size={24} color="#7b57ef" />
          </TouchableOpacity>
        </View>
      </View>
      <SideModal
        isVisible={isModalVisible}
        onClose={() => setModalVisible(false)}
      />
    </SafeAreaView>
  );
};

function ProtectedLayout() {
  const screenWidth = Dimensions.get("window").width;
  const valleyWidth = 90;
  const valleyHeight = 25;
  const { authStatus } = useAuthenticator((context) => [context.authStatus]);
  const { user, setUser, fetchUserMediaUrl } = useUserContext();
  const [isLoading, setIsLoading] = useState(true);
  const [isProfilePictureLoading, setIsProfilePictureLoading] = useState(true);
  const navigation = useNavigation();
  const pathname = usePathname();

  // Check if we're in a UserProfile page
  const isUserProfilePage = pathname.includes("/Userprofile/");

  // For double tap detection
  const [lastTabPress, setLastTabPress] = useState(0);
  const [activeTab, setActiveTab] = useState("index");
  const [shouldScrollToTop, setShouldScrollToTop] = useState(false);

  // Get URL parameters
  const params = useLocalSearchParams();
  const skipLoading = params.skipLoading === "true";

  const [authState, setAuthState] = useState<UserState>({
    userId: null,
    email: null,
    given_name: null,
    family_name: null,
    picture: null,
  });

  // Handle tab press for double tap detection
  const handleTabPress = (tabName: string) => {
    const now = Date.now();

    // Check if it's a double tap on either Home or Profile tabs
    if (
      (tabName === "index" || tabName === "profile") &&
      activeTab === tabName
    ) {
      // Check if it's a double tap (within 500ms)
      if (now - lastTabPress < 500) {
        // Trigger scroll to top
        setShouldScrollToTop(true);
        // Reset the flag after a short delay
        setTimeout(() => {
          setShouldScrollToTop(false);
        }, 100);
      }
    }

    setActiveTab(tabName);
    setLastTabPress(now);
  };

  // Initial auth check and user data setup
  useEffect(() => {
    const initializeUserData = async () => {
      try {
        if (authStatus === "authenticated") {
          const session = await fetchAuthSession();
          const { userId } = await getCurrentUser();
          const idTokenPayload = session?.tokens?.idToken?.payload;

          const currentAuthState: UserState = {
            userId,
            email: idTokenPayload?.email as string | null,
            given_name: idTokenPayload?.given_name as string | null,
            family_name: idTokenPayload?.family_name as string | null,
            picture: idTokenPayload?.picture as string | null,
          };

          setAuthState(currentAuthState);

          // Fetch or create user profile
          if (currentAuthState.userId && currentAuthState.email) {
            let profile = await getUserData(currentAuthState.userId);

            if (!profile) {
              await CreateUser(
                currentAuthState.userId,
                currentAuthState.email as string
              );
              profile = await getUserData(currentAuthState.userId);
            }

            const updatedUser = {
              ...user,
              ...profile,
              user_id: currentAuthState.userId,
              email: currentAuthState.email,
              first_name:
                profile?.first_name ||
                currentAuthState.given_name ||
                user.first_name ||
                "",
              last_name:
                profile?.last_name ||
                currentAuthState.family_name ||
                user.last_name ||
                "",
              user_name:
                profile?.user_name ||
                (currentAuthState.given_name && currentAuthState.family_name
                  ? `${currentAuthState.given_name}${currentAuthState.family_name}`
                  : user.user_name || ""),

              entityType: profile?.entityType || user.entityType || "USER",
            };

            setUser(updatedUser);

            // Fetch user media URL (profile picture)
            setIsProfilePictureLoading(true);
            await fetchUserMediaUrl();
            setIsProfilePictureLoading(false);
          }
        }
      } catch (error) {
        console.error("Error initializing user data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeUserData();
  }, [authStatus]);

  // If we should skip the loading screen (coming from splash screen)
  // and we're still loading, don't show another loading indicator
  if (isLoading && !skipLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#7b57ef" />
      </View>
    );
  }

  if (authStatus !== "authenticated") {
    return <Redirect href="/pages/auth/sign-in" />;
  }

  // Check if profile is incomplete and redirect if necessary
  if (
    user.user_id &&
    (!user.user_name?.length ||
      !user.first_name?.length ||
      !user.last_name?.length ||
      !user.phone_number?.length)
  ) {
    return <Redirect href="/(tabs)/pages/profile" />;
  }

  return (
    <TabNavigationContext.Provider
      value={{ shouldScrollToTop, setShouldScrollToTop }}
    >
      <StatusBar
        barStyle="dark-content"
        backgroundColor="white"
        translucent={false}
      />

      {/* Only show CustomHeader when not on UserProfile page */}
      {!isUserProfilePage && <CustomHeader />}

      {/* Valley Shape Background */}
      <View className="absolute bottom-[70px] w-full h-[25px] bg-white z-0 overflow-hidden">
        <View
          style={{
            position: "absolute",
            bottom: -valleyHeight * 3,
            left: (screenWidth - valleyWidth) / 2,
            width: valleyWidth,
            height: valleyHeight * 2,
            borderRadius: valleyWidth / 2,
          }}
          className="bg-[#f0f0f0]"
        />
      </View>

      {/* Floating Button */}
      <View className="absolute bottom-[30px] self-center z-50 bg-[#7b57ef] rounded-full shadow-xl p-[15px]">
        <AntDesign name="plus" size={35} color="#ffffff" />
      </View>

      {/* Bottom Tabs */}
      <Tabs
        screenOptions={{
          header: () => null,
          tabBarStyle: {
            height: 70,
            backgroundColor: "#ffffff",
            shadowColor: "#000",
            shadowOpacity: 0.1,
            shadowRadius: 20,
            borderTopWidth: 0,
          },
          tabBarActiveTintColor: "#7b57ef",
          tabBarInactiveTintColor: "#B3B3B3",
        }}
      >
        <Tabs.Screen
          name="Userprofile"
          options={{
            tabBarItemStyle: { display: "none" },
          }}
        />
        <Tabs.Screen
          name="index"
          options={{
            tabBarIcon: ({ color }) => <HomeIcon color={color} />,
            tabBarLabel: () => null,
          }}
          listeners={{
            tabPress: () => handleTabPress("index"),
          }}
        />
        <Tabs.Screen
          name="friends"
          options={{
            tabBarIcon: ({ color }) => <FriendsIcon color={color} />,
            tabBarLabel: () => null,
          }}
          listeners={{
            tabPress: () => handleTabPress("friends"),
          }}
        />
        <Tabs.Screen
          name="post"
          options={{
            tabBarIcon: () => <View className="w-[30px] h-[30px]" />,
            tabBarLabel: () => null,
          }}
          listeners={{
            tabPress: () => handleTabPress("post"),
          }}
        />
        <Tabs.Screen
          name="message"
          options={{
            tabBarIcon: ({ color }) => <MessageIcon color={color} />,
            tabBarLabel: () => null,
          }}
          listeners={{
            tabPress: () => handleTabPress("message"),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            tabBarIcon: ({ color }) => (
              <View>
                {isProfilePictureLoading ? (
                  <ActivityIndicator size="small" color="#7b57ef" />
                ) : (
                  <ProfileIcon color={color} />
                )}
              </View>
            ),
            tabBarLabel: () => null,
          }}
          listeners={{
            tabPress: () => handleTabPress("profile"),
          }}
        />
      </Tabs>
    </TabNavigationContext.Provider>
  );
}

export default ProtectedLayout;
