import React, { useEffect, useState, useRef, useContext } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

import { useUserContext } from "../../../../context/UserContext";
import PostsFeed from "../../../../components/Post/postView/OwnPostListItem";
import { EditProfileModal } from "../../../../components/Profile/editProfile";
import { OwnfetchPosts } from "../../../../action/action";
import { TabNavigationContext } from "./_layout"; // Import the context

const Profile = () => {
  const { user } = useUserContext();
  const [activeTab, setActiveTab] = useState("posts");
  const [postsQuantity, setPostQuantity] = useState(0);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const screenWidth = Dimensions.get("window").width;
  const scrollViewRef = useRef<ScrollView>(null);

  // Use the context to listen for scroll to top events
  const { shouldScrollToTop } = useContext(TabNavigationContext);

  // Listen for changes to shouldScrollToTop
  useEffect(() => {
    if (shouldScrollToTop && scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ y: 0, animated: true });
    }
  }, [shouldScrollToTop]);

  // Function to scroll to top manually
  const scrollToTop = () => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ y: 0, animated: true });
    }
  };

  // Dummy data
  function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
  }

  useEffect(() => {
    async function fetchPostQuantity() {
      if (!user?.user_id) return; // Ensure user.user_id is valid

      try {
        const response = await OwnfetchPosts(user.user_id);
        setPostQuantity(response.length);
      } catch (error) {
        console.error("Failed to fetch post quantity:", error);
      }
    }

    fetchPostQuantity();
  }, [user?.user_id]);

  const profileData = {
    username: user.user_name,
    posts: postsQuantity,
    followers: user.follower_count,
    following: user.following_count,
    fullName: `${capitalizeFirstLetter(
      user.first_name
    )} ${capitalizeFirstLetter(user.last_name)}`,
    bio: "Living life one photo at a time 📸\nTravel enthusiast 🌍\nFood lover 🍕",
    profileImage: user.mediaUrl,
  };

  const renderGrid = (items: string[]) => {
    return (
      <View style={styles.gridContainer}>
        {items.map((item, index) => (
          <Image
            key={index}
            source={{ uri: item }}
            style={[
              styles.gridItem,
              { width: screenWidth / 3 - 2, height: screenWidth / 3 - 2 },
            ]}
          />
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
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
              <Text style={styles.statNumber}>{profileData.followers}</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statNumber}>{profileData.following}</Text>
              <Text style={styles.statLabel}>Following</Text>
            </View>
          </View>
        </View>

        {/* Bio Section */}
        <View style={styles.bioSection}>
          <Text style={styles.fullName}>{profileData.fullName}</Text>
          <Text style={styles.bio}>{profileData.bio}</Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => setIsEditModalVisible(true)}
          >
            <Text style={styles.buttonText}>Edit Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.shareButton}>
            <Text style={styles.buttonText}>Share Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Edit Profile Modal */}
        <EditProfileModal
          visible={isEditModalVisible}
          onClose={() => setIsEditModalVisible(false)}
        />

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === "posts" && styles.activeTab]}
            onPress={() => setActiveTab("posts")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "posts" && { color: "#8262da" },
              ]}
            >
              Posts
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === "reels" && styles.activeTab]}
            onPress={() => setActiveTab("reels")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "reels" && { color: "#8262da" },
              ]}
            >
              Premium
            </Text>
          </TouchableOpacity>
        </View>

        <View>
          {user.mediaUrl ? (
            <PostsFeed UserAvatar={user.mediaUrl} userId={user.user_id} />
          ) : null}
        </View>
      </ScrollView>

      {/* Scroll to Top Button */}
    </View>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
    fontFamily: "Montserrat_500Medium",
  },
  header: {
    flexDirection: "row",
    padding: 20,
    alignItems: "center",
    fontFamily: "Montserrat_500Medium",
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
    fontFamily: "Montserrat_500Medium",
  },
  stat: {
    alignItems: "center",
    fontFamily: "Montserrat_500Medium",
  },
  statNumber: {
    fontSize: 16,
    fontWeight: "bold",
    fontFamily: "Montserrat_500Medium",
  },
  statLabel: {
    fontSize: 16,
    color: "#666",
    fontFamily: "Montserrat_500Medium",
  },
  bioSection: {
    paddingHorizontal: 20,
    fontFamily: "Montserrat_500Medium",
  },
  username: {
    fontSize: 16,
    fontWeight: "bold",
    fontFamily: "Montserrat_500Medium",
  },
  fullName: {
    fontSize: 20,

    fontFamily: "Montserrat_500Medium",
  },
  bio: {
    fontSize: 14,
    marginTop: 4,
    fontFamily: "Montserrat_500Medium",
    color: "gray",
  },
  actionButtons: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginTop: 15,
    marginBottom: 15,
    fontFamily: "Montserrat_500Medium",
  },
  editButton: {
    flex: 1,
    backgroundColor: "#8262da",
    padding: 8,
    borderRadius: 15,
    marginRight: 5,
    alignItems: "center",
    fontFamily: "Montserrat_500Medium",
  },
  shareButton: {
    flex: 1,
    backgroundColor: "#8262da",
    padding: 8,
    borderRadius: 15,
    marginLeft: 5,
    alignItems: "center",
  },
  buttonText: {
    fontFamily: "Montserrat_500Medium",
    color: "#fff",
  },
  tabs: {
    flexDirection: "row",

    marginLeft: 15,
    marginRight: 15,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#efefef",
    marginBottom: 20,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: "#8262da",
    color: "#8262da !important",
  },
  tabText: {
    fontSize: 14,
    fontFamily: "Montserrat_500Medium",
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 1,
  },
  gridItem: {
    margin: 1,
  },
});

export default Profile;
