import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  forwardRef,
  useImperativeHandle,
} from "react";
import { View, Text, ScrollView, RefreshControl } from "react-native";
import { Post } from "../../../utils/types";
import {
  fetchPosts,
  likePost,
  fetchMediaPostData,
} from "../../../action/action";
import { useUserContext } from "../../../context/UserContext";
import PostCard from "./PostCard";
import CommentModal from "../../Comment/PostComment";
import LikeModal from "../../Like/LikeModal";
import PostSkeleton from "./PostSkeleton";

export interface PostsFeedProps {
  onRefresh?: () => void;
  refreshing?: boolean;
  UserAvatar: string;
}

export interface PostsFeedRef {
  loadPosts: () => Promise<void>;
}

const PostsFeed = forwardRef<PostsFeedRef, PostsFeedProps>(
  ({ onRefresh, refreshing, UserAvatar }, ref) => {
    const { user } = useUserContext();
    const [isLikeModalVisible, setIsLikeModalVisible] = useState(false);
    const [selectedPostForLikes, setSelectedPostForLikes] = useState<
      string | null
    >(null);
    const [posts, setPosts] = useState<Post[]>([]);
    const [postImages, setPostImages] = useState<{ [key: string]: string[] }>(
      {}
    );
    const [imageLoadErrors, setImageLoadErrors] = useState<{
      [key: string]: boolean;
    }>({});
    const [isLoading, setIsLoading] = useState(true);
    const [isCommentModalVisible, setIsCommentModalVisible] = useState(false);
    const [selectedPost, setSelectedPost] = useState<Post | null>(null);

    const handleLikePost = useCallback(
      async (postId: string, is_liked: boolean) => {
        try {
          if (!user?.user_id) return; // Check if user_id exists

          setPosts((currentPosts) =>
            currentPosts.map((post) =>
              post.post_id === postId
                ? {
                    ...post,
                    is_liked: !post.is_liked,
                    like_count: post.is_liked
                      ? post.like_count - 1
                      : post.like_count + 1,
                  }
                : post
            )
          );

          await likePost({
            user_id: user.user_id,
            entity_id: postId,
            parent_entity_id: postId,
            type: "POST",
          });
        } catch (error) {
          console.error("Like post error:", error);
        }
      },
      [user?.user_id]
    );

    const loadPosts = useCallback(async () => {
      if (!user?.user_id) return; // Only proceed if user_id exists

      setIsLoading(true);
      try {
        console.log("Loading posts for user:", user.user_id);
        const postsResults = await fetchPosts(user.user_id);
        // console.log(postsResults);
        if (postsResults && postsResults.length > 0) {
          setPosts(postsResults);

          // Clear existing post images when reloading
          setPostImages({});
          setImageLoadErrors({});

          postsResults.forEach(async (post) => {
            try {
              const mediaUrls = await fetchMediaPostData(post.post_id, "POST");

              if (mediaUrls && Array.isArray(mediaUrls)) {
                setPostImages((prev) => ({
                  ...prev,
                  [post.post_id]: mediaUrls,
                }));
              }
            } catch (error) {
              console.error(
                "Error fetching media for post:",
                post.post_id,
                error
              );
              setImageLoadErrors((prev) => ({ ...prev, [post.post_id]: true }));
            }
          });
        } else {
          setPosts([]);
        }
        setIsLoading(false);
      } catch (err) {
        console.error("Error loading posts:", err);
        setIsLoading(false);
      }
    }, [user?.user_id]);

    // Expose the loadPosts method to parent components via ref
    useImperativeHandle(ref, () => ({
      loadPosts,
    }));

    useEffect(() => {
      // Only call loadPosts when user_id is available
      if (user?.user_id) {
        loadPosts();
      }
    }, [user?.user_id, loadPosts]);

    const handleRefresh = useCallback(async () => {
      if (user?.user_id && onRefresh) {
        onRefresh();
      } else if (user?.user_id) {
        // If no onRefresh provided but user_id exists, use our loadPosts
        await loadPosts();
      }
    }, [onRefresh, user?.user_id, loadPosts]);

    const formatTimeAgo = useMemo(() => {
      return (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor(
          (now.getTime() - date.getTime()) / 1000
        );

        if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
        if (diffInSeconds < 3600)
          return `${Math.floor(diffInSeconds / 60)}m ago`;
        if (diffInSeconds < 86400)
          return `${Math.floor(diffInSeconds / 3600)}h ago`;
        return `${Math.floor(diffInSeconds / 86400)}d ago`;
      };
    }, []);

    // Always show skeleton loader while user_id is loading or posts are loading
    if (!user?.user_id || isLoading) {
      return (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          {[1, 2, 3].map((item) => (
            <PostSkeleton key={item.toString()} />
          ))}
        </ScrollView>
      );
    }

    // Render empty state if no posts are available
    if (posts.length === 0) {
      return (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <Text
            style={{
              color: "gray",
              fontSize: 30,
              textAlign: "center",
              fontFamily: "Montserrant_500Medium",
            }}
          >
            Be the first one to share something amazing!
          </Text>
        </View>
      );
    }

    return (
      <>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, padding: 0 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing || false}
              onRefresh={handleRefresh}
              colors={["#7b57ef"]}
              tintColor="#7b57ef"
              title="Pull to refresh"
              titleColor="#7b57ef"
            />
          }
        >
          {posts.map((post) => (
            <PostCard
              key={post.post_id}
              post={post}
              postList={posts}
              setPostList={setPosts}
              UserAvatar={UserAvatar}
              imageUrls={postImages[post.post_id] || []}
              onImageError={() =>
                setImageLoadErrors((prev) => ({
                  ...prev,
                  [post.post_id]: true,
                }))
              }
              formatTimeAgo={formatTimeAgo}
              onLikePress={() => handleLikePost(post.post_id, post.is_liked)}
              onCommentPress={() => {
                setIsCommentModalVisible(true);
                setSelectedPost(post);
              }}
              onLikeUsersPress={() => {
                setIsLikeModalVisible(true);
                setSelectedPostForLikes(post.post_id);
              }}
              isOwnPost={post.post_user_data.user_id === user.user_id}
              onRefresh={handleRefresh}
            />
          ))}
        </ScrollView>
        <CommentModal
          visible={isCommentModalVisible}
          onClose={() => {
            setIsCommentModalVisible(false);
            setSelectedPost(null);
          }}
          postData={selectedPost ? selectedPost.post_id : ""}
        />

        <LikeModal
          visible={isLikeModalVisible}
          onClose={() => setIsLikeModalVisible(false)}
          postId={selectedPostForLikes || ""}
        />
      </>
    );
  }
);

export default PostsFeed;
