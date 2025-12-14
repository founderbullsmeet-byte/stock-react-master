import React, { useState } from "react";
import { View, Text, TouchableOpacity, Modal, StyleSheet } from "react-native";
import { Feather, MaterialIcons } from "@expo/vector-icons";
import axios from "axios";
import { Alert } from "react-native";
import { Post } from "../../../utils/types";
import EditPostModal from "./editPostModal";
import { useUserContext } from "../../../context/UserContext"; // Assuming you have a UserContext

interface PostOptionsMenuProps {
  visible: boolean;
  onClose: () => void;
  postId: string;
  isOwnPost: boolean;
  isFollowing: boolean;
  onFollowToggle: () => void;
  onPostDeleted?: () => void;
  postList?: Post[];
  setPostList: React.Dispatch<React.SetStateAction<Post[]>>;
  description: string; // Add description prop
  imageUrls: string[];
  onRefresh?: () => void;
}

const PostOptionsMenu: React.FC<PostOptionsMenuProps> = ({
  visible,
  onClose,
  postId,
  isOwnPost,
  isFollowing,
  onFollowToggle,
  onPostDeleted,
  postList,
  setPostList,
  description, // Destructure description
  imageUrls,
  onRefresh,
}) => {
  const { user } = useUserContext(); // Get current user
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);

  const handleDeletePost = async () => {
    try {
      if (!postId) {
        Alert.alert("Error", "Post ID not found");
        return;
      }

      // Start by removing the post from UI to provide immediate feedback
      if (postList) {
        const updatedPostList = postList.filter(
          (post) => post.post_id !== postId
        );
        setPostList(updatedPostList);
      }

      // Then make the API call
      const result = await axios.delete(
        "https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/post/",
        {
          headers: {
            "Content-Type": "application/json",
          },
          data: {
            post_id: postId,
          },
        }
      );

      console.log("Post deleted:", result.data);
      Alert.alert("Success", "Post deleted successfully");

      // Call the onPostDeleted callback (if provided)
      if (onPostDeleted) {
        onPostDeleted();
      }

      onClose();
    } catch (error) {
      console.error("Failed to delete post:", error);
      Alert.alert("Error", "Failed to delete post. Please try again.");
    }
  };

  const confirmDeletePost = () => {
    // Close the options menu first
    onClose();

    // Then show the delete confirmation alert
    Alert.alert(
      "Delete Post",
      "Are you sure you want to delete this post? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", onPress: handleDeletePost, style: "destructive" },
      ]
    );
  };

  const handleEditPost = () => {
    onClose(); // Close options menu
    setIsEditModalVisible(true); // Open edit modal
  };

  return (
    <>
      <Modal
        visible={visible}
        transparent={true}
        animationType="fade"
        onRequestClose={onClose}
      >
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={onClose}
        >
          <View style={styles.menuContainer}>
            <View style={styles.menu}>
              {isOwnPost ? (
                <>
                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={confirmDeletePost}
                  >
                    <MaterialIcons
                      name="delete-outline"
                      size={24}
                      color="#FF3B30"
                    />
                    <Text style={[styles.menuText, styles.deleteText]}>
                      Delete post
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={handleEditPost}
                  >
                    <Feather name="edit" size={22} color="#333" />
                    <Text style={styles.menuText}>Edit post</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => {
                      onFollowToggle();
                      onClose();
                    }}
                  >
                    <MaterialIcons
                      name={isFollowing ? "person-remove" : "person-add"}
                      size={22}
                      color="#333"
                    />
                    <Text style={styles.menuText}>
                      {isFollowing ? "Unfollow" : "Follow"}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.menuItem} onPress={onClose}>
                    <MaterialIcons
                      name="visibility-off"
                      size={22}
                      color="#333"
                    />
                    <Text style={styles.menuText}>Hide post</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.menuItem} onPress={onClose}>
                    <MaterialIcons name="report" size={22} color="#333" />
                    <Text style={styles.menuText}>Report post</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Edit Post Modal */}
      <EditPostModal
        visible={isEditModalVisible}
        onClose={() => setIsEditModalVisible(false)}
        postId={postId}
        userId={user.user_id}
        currentDescription={description}
        postList={postList}
        setPostList={setPostList}
        imageUrls={imageUrls}
        onRefresh={onRefresh}
      />
    </>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  menuContainer: {
    width: "80%",
    borderRadius: 12,
    overflow: "hidden",
  },
  menu: {
    backgroundColor: "white",
    borderRadius: 12,
    paddingVertical: 8,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  menuText: {
    marginLeft: 12,
    fontSize: 16,
    fontFamily: "Montserrat_500Medium",
  },
  deleteText: {
    color: "#FF3B30",
  },
});

export default PostOptionsMenu;
