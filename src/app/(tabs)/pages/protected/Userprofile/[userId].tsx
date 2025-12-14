import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import { OwnfetchPosts, getUserData } from "../../../../../action/action";
import PostsFeed from "../../../../../components/Post/postView/userPostListItem";
import Feather from "@expo/vector-icons/Feather";
import axios from "axios";
import { useUserContext } from "../../../../../context/UserContext";
import { useRouter } from "expo-router";

// Conditionally import SafeAreaView based on the platform
let SafeAreaView;
if (Platform.OS === "ios") {
  SafeAreaView = require("react-native").SafeAreaView;
} else {
  SafeAreaView = require("react-native-safe-area-context").SafeAreaView;
}

const { width } = Dimensions.get("window");

interface RouteParams {
  userId: string;
  userAvatar: string;
}

interface UserProfile {
  user_id: string;
  user_name?: string;
  first_name?: string;
  last_name?: string;
  follower_count?: number;
  following_count?: number;
}

const ProfileSkeleton = () => (
  <View style={styles.skeletonContainer}>
    <View style={styles.skeletonHeader}>
      <View style={styles.skeletonImage} />
      <View style={styles.skeletonStats}>
        {[...Array(3)].map((_, i) => (
          <View key={i} style={styles.skeletonStat}>
            <View style={styles.skeletonNumber} />
            <View style={styles.skeletonLabel} />
          </View>
        ))}
      </View>
    </View>
    <View style={styles.skeletonBio}>
      <View style={styles.skeletonName} />
      <View style={styles.skeletonBioText} />
    </View>
  </View>
);

const UserProfilePage = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const router = useRouter();
  const params = route.params as RouteParams;
  const userId = params?.userId;
  const userAvatar = params?.userAvatar;

  const [activeTab, setActiveTab] = useState("posts");
  const [postsQuantity, setPostQuantity] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [Profile, setProfile] = useState<UserProfile | null>(null);
  const [userData, setUserData] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isFollowLoading, setIsFollowLoading] = useState(false);
  const { user } = useUserContext();

  function capitalizeFirstLetter(string?: string): string {
    return (
      string?.charAt(0).toUpperCase() + string?.slice(1).toLowerCase() || ""
    );
  }

  useEffect(() => {
    async function fetchUserData() {
      if (!userId) return;
      setIsLoading(true);
      try {
        const userData = await getUserData(userId);
        setUserData(userData);

        const postsResponse = await OwnfetchPosts(userId);
        const userProfile = await getUserData(userId);

        if (postsResponse && Array.isArray(postsResponse)) {
          setPostQuantity(postsResponse.length);
        }
        setProfile(userProfile);
        checkFollowStatus();
      } catch (error) {
        console.error("Failed to fetch user data:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchUserData();
  }, [userId]);

  const checkFollowStatus = async () => {
    if (!userId || !user.user_id) return;

    try {
      const response = await axios.get(
        `https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/followings/USER/${user.user_id}/`
      );

      const isAlreadyFollowing = response.data.follows?.some(
        (follow: { following_id: string; is_followed: boolean }) =>
          follow.following_id === userId && follow.is_followed === true
      );

      setIsFollowing(!!isAlreadyFollowing);
    } catch (error) {
      console.error("Failed to check follow status:", error);
    }
  };

  const handleFollowToggle = async () => {
    if (!userId || !user.user_id) return;

    setIsFollowLoading(true);
    try {
      await axios.put(
        "https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/follow/",
        {
          follower_id: user.user_id,
          following_id: userId,
          is_followed: !isFollowing,
          type: "USER",
        }
      );

      // Update local state and refetch profile to get updated counts
      setIsFollowing(!isFollowing);
      const userProfile = await getUserData(userId);
      setProfile(userProfile);
    } catch (error) {
      console.error("Failed to toggle follow status:", error);
      Alert.alert("Error", "Failed to update follow status. Please try again.");
    } finally {
      setIsFollowLoading(false);
    }
  };

  const profileData = {
    username: Profile?.user_name || "",
    posts: postsQuantity,
    followers: Profile?.follower_count || 0,
    following: Profile?.following_count || 0,
    fullName: `${capitalizeFirstLetter(
      Profile?.first_name
    )} ${capitalizeFirstLetter(Profile?.last_name)}`,
    bio: "Living life one photo at a time 📸\nTravel enthusiast 🌍\nFood lover 🍕",
    profileImage: userAvatar,
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View style={styles.container}>
        <View style={styles.modalHeader}>
          <TouchableOpacity
            onPress={() => router.push("/pages/protected")}
            style={styles.closeButton}
          >
            <Feather name="arrow-left" size={24} color="#7b57ef" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{profileData.fullName}</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {isLoading ? (
            <ProfileSkeleton />
          ) : (
            <>
              <View style={styles.header}>
                <Image
                  source={{ uri: profileData.profileImage }}
                  style={styles.profileImage}
                />
                <View style={styles.statsContainer}>
                  <View style={styles.stat}>
                    <Text style={styles.statNumber}>{profileData.posts}</Text>
                    <Text style={styles.statLabel}>Posts</Text>
                  </View>
                  <View style={styles.stat}>
                    <Text style={styles.statNumber}>
                      {profileData.followers}
                    </Text>
                    <Text style={styles.statLabel}>Followers</Text>
                  </View>
                  <View style={styles.stat}>
                    <Text style={styles.statNumber}>
                      {profileData.following}
                    </Text>
                    <Text style={styles.statLabel}>Following</Text>
                  </View>
                </View>
              </View>

              <View style={styles.bioSection}>
                <Text style={styles.fullName}>{profileData.fullName}</Text>
                <Text style={styles.bio}>{profileData.bio}</Text>
              </View>

              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={[
                    styles.followButton,
                    isFollowing && styles.followingButton,
                    isFollowLoading && styles.disabledButton,
                  ]}
                  onPress={handleFollowToggle}
                  disabled={isFollowLoading}
                >
                  <Text
                    style={[
                      styles.buttonText,
                      isFollowing && styles.followingButtonText,
                    ]}
                  >
                    {isFollowLoading
                      ? "Loading..."
                      : isFollowing
                      ? "Unfollow"
                      : "Follow"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.messageButton}>
                  <Text style={styles.buttonText}>Message</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.tabs}>
                <TouchableOpacity
                  style={[
                    styles.tab,
                    activeTab === "posts" && styles.activeTab,
                  ]}
                  onPress={() => setActiveTab("posts")}
                >
                  <Text
                    style={[
                      styles.tabText,
                      activeTab === "posts" && styles.activeTabText,
                    ]}
                  >
                    Posts
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.tab,
                    activeTab === "reels" && styles.activeTab,
                  ]}
                  onPress={() => setActiveTab("reels")}
                >
                  <Text
                    style={[
                      styles.tabText,
                      activeTab === "reels" && styles.activeTabText,
                    ]}
                  >
                    Premium
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.feedContainer}>
                <View style={styles.feedContent}>
                  {userData ? (
                    <PostsFeed UserAvatar={userAvatar} userId={userId} />
                  ) : null}
                </View>
              </View>
            </>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  followingButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#c7c7c7",
  },
  followingButtonText: {
    color: "black",
  },
  disabledButton: {
    opacity: 0.7,
  },
  editProfileButton: {
    flex: 1,
    backgroundColor: "#f0f0f0",
    padding: 8,
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 4,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    fontFamily: "Montserrat_500Medium",
    flex: 1,
    textAlign: "center",
  },
  closeButton: {
    padding: 5,
    width: 40,
  },
  searchButton: {
    padding: 5,
    width: 40,
  },
  searchIcon: {
    fontSize: 20,
  },
  // Skeleton styles
  skeletonContainer: {
    opacity: 0.7,
  },
  skeletonHeader: {
    flexDirection: "row",
    padding: 20,
    alignItems: "center",
  },
  skeletonImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#e0e0e0",
  },
  skeletonStats: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-around",
    marginLeft: 20,
  },
  skeletonStat: {
    alignItems: "center",
  },
  skeletonNumber: {
    width: 30,
    height: 16,
    backgroundColor: "#e0e0e0",
    marginBottom: 5,
    borderRadius: 4,
  },
  skeletonLabel: {
    width: 60,
    height: 14,
    backgroundColor: "#e0e0e0",
    borderRadius: 4,
  },
  skeletonBio: {
    paddingHorizontal: 20,
    marginTop: 10,
  },
  skeletonName: {
    width: 120,
    height: 18,
    backgroundColor: "#e0e0e0",
    marginBottom: 8,
    borderRadius: 4,
  },
  skeletonBioText: {
    width: "90%",
    height: 14,
    backgroundColor: "#e0e0e0",
    marginBottom: 5,
    borderRadius: 4,
  },
  header: {
    flexDirection: "row",
    padding: 20,
    alignItems: "center",
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  statsContainer: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-around",
    marginLeft: 20,
  },
  stat: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 16,
    fontWeight: "bold",
    fontFamily: "Montserrat_600SemiBold",
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    fontFamily: "Montserrat_400Regular",
  },
  bioSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  fullName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 5,
    fontFamily: "Montserrat_600SemiBold",
  },
  bio: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
    fontFamily: "Montserrat_400Regular",
  },
  actionButtons: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  followButton: {
    flex: 1,
    backgroundColor: "#318bfb",
    padding: 8,
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 4,
  },
  messageButton: {
    flex: 1,
    backgroundColor: "#f0f0f0",
    padding: 8,
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 4,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
    fontFamily: "Montserrat_500Medium",
  },
  tabs: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#efefef",
    borderBottomWidth: 1,
    borderBottomColor: "#efefef",
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 15,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: "#000",
  },
  tabText: {
    fontSize: 14,
    color: "#999",
    fontFamily: "Montserrat_500Medium",
  },
  activeTabText: {
    color: "#000",
    fontWeight: "600",
  },
  feedContainer: {
    backgroundColor: "#f5f5f5",
  },
  feedContent: {
    marginTop: 20,
  },
});

export default UserProfilePage;
