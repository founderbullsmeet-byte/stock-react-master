import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Post } from '../utils/types';
import { fetchMediaData, fetchStories, fetchPosts, likePost } from './action';

// Hook to fetch user profile
export const useUserProfile = (entityId: string, entityType: string) => {
  return useQuery({
    queryKey: ['userProfile', entityId, entityType],
    queryFn: ({ queryKey }) => {
      const [, entityId, entityType] = queryKey; // Extract parameters from queryKey
      return fetchMediaData(entityId as string, entityType as string);
    },
  });
};

export const useUserStories = (entityId: string, entityType: string, subType: string) => {
  return useQuery({
    queryKey: ['userStories', entityId, entityType, subType],
    queryFn: async ({ queryKey }) => {
      const [, entityId, entityType, subType] = queryKey; // Extract parameters from queryKey
      return fetchStories(entityId as string, entityType as string, subType as string) || [];
    },
  });
};

// Hook to fetch all posts
export const usePosts = (userId: string) => {
  return useQuery({
    queryKey: ['posts', userId],
    queryFn: () => fetchPosts(userId),
  });
};

// Hook to fetch post image
export const usePostImage = (postId: string) => {
  return useQuery({
    queryKey: ['postImage', postId],
    queryFn: () => fetchMediaData(postId, 'POST'),
    staleTime: Infinity, // Images don't change often
   
  });
};

// Hook to fetch multiple post images in a batch
export const usePostImagesBatch = (postIds: string[]) => {
  return useQuery({
    queryKey: ['postImages', postIds],
    queryFn: async () => {
      const imagePromises = postIds.map(async (postId) => {
        try {
          const mediaUrl = await fetchMediaData(postId, 'POST');
          return { postId, url: mediaUrl, error: false };
        } catch (error) {
          return { postId, url: null, error: true };
        }
      });

      const results = await Promise.all(imagePromises);
      return results.reduce((acc, { postId, url, error }) => {
        acc[postId] = { url, error };
        return acc;
      }, {} as { [key: string]: { url: string | null; error: boolean } });
    },
    enabled: postIds.length > 0,
  });
};

// Hook to handle post liking
export const useLikePost = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      postId,
    }: {
      userId: string;
      postId: string;
    }) => {
      return likePost({
        user_id: userId,
        entity_id: postId,
        parent_entity_id: postId,
        type: 'POST',
      });
    },
    onMutate: async ({ postId }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['posts'] });

      // Snapshot the previous value
      const previousPosts = queryClient.getQueryData<Post[]>(['posts']);

      // Optimistically update posts
      queryClient.setQueryData<Post[]>(['posts'], (old) =>
        old?.map((post) =>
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

      return { previousPosts };
    },
    onError: (err, variables, context) => {
      // Revert the optimistic update
      if (context?.previousPosts) {
        queryClient.setQueryData(['posts'], context.previousPosts);
      }
    },
    onSettled: () => {
      // Refetch posts to ensure server state
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
};