// src/types/postTypes.ts
export interface PostUserData {
    user_id: string;
    first_name: string;
    middle_name: string;
    last_name: string;
  }
  
  export interface Post {
    post_id: string;
    description: string;
    type: string;
    _rank: number;
    is_liked: boolean;
    like_count: number;
    like_users: string[];
    comment_count: number;
    created_at: string;
    post_user_data: PostUserData;
  }

 export interface ApiResponse {
    posts: Post[];
    stories: any;
    base_response: {
        status: string;
        error_code: string;
        error_msg: string;
    };
}

export interface PostsFeedProps {
  
  onRefresh?: () => void;
  refreshing?: boolean;
  UserAvatar: string;
  
}