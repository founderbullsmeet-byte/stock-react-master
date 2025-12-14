import React from "react";
import { View, StyleSheet } from "react-native";
import { Post } from "../../../utils/types";
import PostHeader from "./PostHeader";
import PostContent from "./PostContent";
import PostEngagement from "./PostEngagements";
import PostActions from "./PostActions";

interface PostCardProps {
  post: Post;
  UserAvatar: string;
  imageUrls?: string | string[];
  onImageError: () => void;
  formatTimeAgo: (date: string) => string;
  onLikePress: () => void;
  onCommentPress: () => void;
  onLikeUsersPress: () => void;
  isOwnPost: boolean;
  postList?: Post[];
  setPostList: React.Dispatch<React.SetStateAction<Post[]>>;
  onRefresh?: () => void;
}

const PostCard: React.FC<PostCardProps> = ({
  post,
  UserAvatar,
  imageUrls,
  onImageError,
  formatTimeAgo,
  onLikePress,
  onCommentPress,
  onLikeUsersPress,
  isOwnPost,
  postList,
  setPostList,
  onRefresh,
}) => {
  // console.log(imageUrls);
  const normalizedImageUrls = Array.isArray(imageUrls)
    ? imageUrls
    : imageUrls
    ? [imageUrls]
    : [];
  return (
    <View style={styles.container}>
      <PostHeader
        postId={post.post_id}
        userData={post.post_user_data}
        UserAvatar={UserAvatar}
        createdAt={post.created_at}
        onImageError={onImageError}
        formatTimeAgo={formatTimeAgo}
        isOwnPost={isOwnPost}
        postList={postList}
        setPostList={setPostList}
        description={post.description}
        imageUrls={normalizedImageUrls}
        onRefresh={onRefresh}
      />

      <PostContent
        description={post.description}
        imageUrls={normalizedImageUrls}
        onImageError={onImageError}
      />

      <PostEngagement
        likeCount={post.like_count}
        commentCount={post.comment_count}
        isLiked={post.is_liked}
        onLikePress={onLikeUsersPress}
        onCommentPress={onCommentPress}
        postId={post.post_id}
      />

      <PostActions
        isLiked={post.is_liked}
        onLikePress={onLikePress}
        onCommentPress={onCommentPress}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    marginBottom: 8,
    borderRadius: 16,
    marginHorizontal: 10,
    overflow: "hidden",
    padding: 3,
    // Adding box-shadow with CSS for all 4 sides
    shadowColor: "#000", // Shadow color
    shadowOffset: {
      width: 5, // No horizontal offset
      height: 4, // Vertical offset
    },
    shadowOpacity: 0.6, // Opacity of the shadow
    shadowRadius: 6, // Radius of the shadow's blur
    elevation: 3, // Extra shadow for Android
  },
});

export default PostCard;
