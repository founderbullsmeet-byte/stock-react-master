import React, {
  useCallback,
  useState,
  useRef,
  useEffect,
  useContext,
} from "react";
import {
  Text,
  Modal,
  View,
  RefreshControl,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";

import { MaterialIcons } from "@expo/vector-icons";

import { useUserContext } from "../../../../context/UserContext";
import PostsFeed from "../../../../components/Post/postView/PostListItem";
import StorySection from "../../../../components/Story/StorySection";
import CreatePostModal from "../../../../components/Post/createPost/createPostModal";
import { Header } from "../../../../components/Post/postView/Header";
import { TabNavigationContext } from "./_layout"; // Import the context from your layout file

interface HeaderContentProps {
  mediaUrl: string | null;
  onOpenModal: () => void;
}

interface PostModalProps {
  isVisible: boolean;
  onClose: () => void;
  mediaUrl: string | null;
  userName: string;
  onRefresh: () => Promise<void>; // Add this prop
}

const HeaderContent: React.FC<HeaderContentProps> = React.memo(
  ({ mediaUrl, onOpenModal }) => (
    <>
      <Header mediaUrl={mediaUrl} onOpenModal={onOpenModal} />
      <StorySection />
    </>
  )
);

HeaderContent.displayName = "HeaderContent";

const PostModal: React.FC<PostModalProps> = React.memo(
  ({ isVisible, onClose, mediaUrl, userName, onRefresh }) => {
    const handleClose = () => {
      additionalFunction();

      onClose();
    };

    const additionalFunction = () => {
      onRefresh(); // Use the passed function
    };

    return (
      <Modal
        transparent={true}
        animationType="slide"
        visible={isVisible}
        onRequestClose={handleClose} // Use handleClose instead of onClose directly
      >
        <CreatePostModal
          isVisible={isVisible}
          onClose={handleClose} // Pass handleClose here as well
          mediaUrl={mediaUrl}
          userName={userName}
          jwtToken=""
        />
      </Modal>
    );
  }
);

PostModal.displayName = "PostModal";

const Home: React.FC = () => {
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const { user } = useUserContext();
  const scrollViewRef = useRef<ScrollView>(null);
  const postsFeedRef = useRef<{ loadPosts: () => Promise<void> } | null>(null);

  // Use the context to listen for scroll to top events
  const { shouldScrollToTop } = useContext(TabNavigationContext);

  // Listen for changes to shouldScrollToTop
  useEffect(() => {
    if (shouldScrollToTop) {
      scrollToTop();
    }
  }, [shouldScrollToTop]);

  // Actual refresh implementation that triggers data reload
  const handleRefresh = async () => {
    setRefreshing(true);
    console.log("Refreshing feed...");

    try {
      // Call the loadPosts method from the PostsFeed component
      if (postsFeedRef.current) {
        await postsFeedRef.current.loadPosts();
      }
    } catch (error) {
      console.error("Error refreshing feed:", error);
    } finally {
      setRefreshing(false);
      console.log("Feed refreshed!");
    }
  };

  const handleOpenModal = () => {
    setIsModalVisible(true);
    console.log("handleOpenModal");
  };
  const handleCloseModal = () => setIsModalVisible(false);

  // Scroll to top function
  const scrollToTop = () => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ y: 0, animated: true });
      console.log("Scrolled to top");
    }
  };

  return (
    <View className="flex-1 bg-gray-100">
      <ScrollView
        ref={scrollViewRef}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <HeaderContent mediaUrl={user.mediaUrl} onOpenModal={handleOpenModal} />
        {user.mediaUrl ? (
          <PostsFeed
            UserAvatar={user.mediaUrl}
            refreshing={refreshing}
            onRefresh={handleRefresh}
            ref={postsFeedRef}
          />
        ) : null}
      </ScrollView>

      <PostModal
        isVisible={isModalVisible}
        onClose={handleCloseModal}
        mediaUrl={user.mediaUrl}
        userName={user.user_name}
        onRefresh={handleRefresh} // Pass the function
      />
    </View>
  );
};

export default Home;
