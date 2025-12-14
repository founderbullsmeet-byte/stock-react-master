import axios from 'axios';

const API_URL = 'https://e5cemqzmmp.us-east-1.awsapprunner.com/v1';


export interface UserData {
  first_name: string;
  last_name: string;
  middle_name: string;
  user_id: string;
}

export interface CommentData {
  comment_id: string;
  comment_user_data: UserData;
  created_at: string;
  description: string;
  entity_id: string;
  like_count: number;
  type: "POST" | "COMMENT";
}

export interface ApiResponseComment{
  comments: CommentData[];
  base_response: {
    status: string;
    error_code: string;
    error_msg: string;
  };
}

export interface ReplyTo {
  parentId: string;
  userName: string;
  addNewReply?: (reply: CommentData) => void;
}


interface BaseResponse {
  status: string;
  error_code: string;
  error_msg: string;
}

interface UserProfile {
  user_id: string;
  user_name: string;
  name_prefix: string;
  first_name: string;
  middle_name?: string; // Optional field as it might not be provided
  last_name: string;
  email: string;
  country_code: string;
  phone_number: string;
  gender: string;
  date_of_birth: string; // Can be parsed later to a Date object
  email_verified: boolean;
  phone_number_verified: boolean;
  follower_count: number;
  following_count: number;
  subscriber_count: number;
  base_response: BaseResponse;
}

import {Post,ApiResponse} from '../utils/types'
// Reuse your existing `fetchMediaData` function here:
export const fetchMediaData = async (entityId: string, entityType: string): Promise<string | null> => {
 
  const token = "token"
  try {
   
    const response = await axios.post(
      `${API_URL}/medias/`,
      {
        entity_id: entityId,
        entity_type: entityType,
      },
      {
        headers: {
          'X-Jwt-Token': token, // Replace with your JWT token
          'Content-Type': 'application/json',
          
        },
      }
    );
   
    const { media_details: mediaDetails } = response.data;

    // Check and log media details
    if (Array.isArray(mediaDetails) && mediaDetails.length > 0) {
     //console.log('Media details retrieved:', mediaDetails);
     
     
      return mediaDetails[0].media_url;
    } else {
     
      return null;
    }
  } catch (error: any) {

    console.error('Full Error Stack:', error);
    return null;
  }
};


export const fetchMediaPostData = async (entityId: string, entityType: string): Promise<string[]> => {
  const token = "token";
  try {
    const response = await axios.post(
      `${API_URL}/medias/`,
      {
        entity_id: entityId,
        entity_type: entityType,
      },
      {
        headers: {
          'X-Jwt-Token': token,
          'Content-Type': 'application/json',
        },
      }
    );
   
    const { media_details: mediaDetails } = response.data;

    if (Array.isArray(mediaDetails) && mediaDetails.length > 0) {
      return mediaDetails.map(media => media.media_url);
    }
    
    return [];
  } catch (error: any) {
    console.error('Full Error Stack:', error);
    return [];
  }
};

export async function OwnfetchPosts(userId: string): Promise<Post[] | null> {
  const url = `https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/users/${userId}/posts`;
  const token = 'your-jwt-token-here'; // Replace with your actual token

  try {
    //console.log(userId);
    if(!userId){
      return null;
    }
      const response = await axios.get<ApiResponse>(
          url,
          
          {
              headers: {
                  'X-Jwt-Token': token,
                  'Content-Type': 'application/json',
              }
          }
      );

      if (response.data && response.data.posts) {
          //console.log("Posts retrieved successfully:", response.data.posts);
          return response.data.posts.reverse();
      } else {
          console.warn("No posts found in the response.");
          return null;
      }
  } catch (error) {
      console.error("Error fetching posts:", error);
      return null;
  }
}


  export async function fetchPosts(userId: string): Promise<Post[] | null> {
    const url = 'https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/feed/stories/';
    const token = 'your-jwt-token-here'; // Replace with your actual token

    try {

      if(!userId){
        return null;
      }
      //console.log(userId);
        const response = await axios.post<ApiResponse>(
            url,
            {
                entity_id: userId,
                type: "USER",
                sub_type: "POST"
            },
            {
                headers: {
                    'X-Jwt-Token': token,
                    'Content-Type': 'application/json',
                }
            }
        );

        if (response.data && response.data.posts) {
            //console.log("Posts retrieved successfully:", response.data.posts);
            return response.data.posts.reverse();
        } else {
            console.warn("No posts found in the response.");
            return null;
        }
    } catch (error) {
        console.error("Error fetching posts:", error);
        return null;
    }
}



export async function fetchStories(entityId: string , entityType: string , subType:string ): Promise<[] | null> {
    const url = 'https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/feed/posts/';
    const token = 'your-jwt-token-here'; // Replace with your actual token 
    //const {user: userContext} = useUserContext();


    try {
        const response = await axios.post(
            url,
            {
                entity_id: entityId,
                type: entityType,
                sub_type: subType,
            },
            {
                headers: {
                    'X-Jwt-Token': token,
                    'Content-Type': 'application/json',
                }
            }
        );

        if (response.data && response.data.stories) {
            // Transform the API response into a format suitable for rendering
            const transformedStories = response.data.stories;
            //console.log(transformedStories);
            return transformedStories;
        } else {
           // console.warn("No stories found in the response.");
            return null;
        }
    } catch (error) {
        console.error("Error fetching stories:", error);
        return null;
    }
}


interface LikePostParams {
  user_id: string;
  entity_id: string;
  parent_entity_id: string;
  type: string;
 
}

export const likePost = async (params: LikePostParams): Promise<void> => {
  try {
    const response = await axios.put(
      'https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/like/', 
      params,
      {
        headers: {
          'X-Jwt-Token': '', // Replace with actual token
          'Content-Type': 'application/json'
        }
      }
    );
    
    // Optionally handle the response if needed
    return response.data;
  } catch (error) {
    console.error('Error liking post:', error);
    throw error;
  }
};





export const createStoryAndUploadImage = async (userId: string, selectedImage: string) => {
  // Step 1: Create Story
  const storyResponse = await axios.put(
    "https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/story/",
    {
      user_id: userId,
      type: "PUBLIC",
    },
    {
      headers: {
        "Content-Type": "application/json",
        "X-Jwt-Token": "", // Add your JWT token here
      },
    }
  );

  const storyId = storyResponse.data.stories[0].story_list[0].story_id;

  // Step 2: Upload Image
  const formData = new FormData();
  formData.append("images", {
    uri: selectedImage,
    type: "image/jpeg",
    name: "story_image.jpg",
  });

  formData.append(
    "payload",
    JSON.stringify({
      entity_id: storyId,
      entity_type: "STORY",
    })
  );

  await axios.put(
    "https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/images/",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
        "X-Jwt-Token": "", // Add your JWT token here
      },
    }
  );
};


export const DeleteStory = async (storyId: string) => {
    try {
      await axios.delete(
        "https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/story/",
        {
          headers: {
            "X-Jwt-Token": "", // Add your JWT token here
            "Content-Type": "application/json"
          },
          data: {
            story_id: storyId
          }
        }
      );
      return true;
    } catch (error) {
     // console.error("Story deletion error:", error);
      return false;
    }
  };
  

  


export const getUserData = async (user_id: string): Promise<any> => {
  const token = "your_jwt_token"; // Replace with your actual token

  
    const response = await fetch(`https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/users/${user_id}/`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "X-Jwt-Token": token, // Add your actual JWT Token here
      },
    });



    if (!response.ok) {
      console.log("No user found");
      return  null;
    }

    const data = await response.json();
   //console.log(data);
    return data;
 
};

export async function CreateUser(userId: string, email: string): Promise<void> {
  const url = `https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/user/`;
  const token = 'X-Jwt-Token'; // Replace this with your actual JWT token if needed

  console.log("CreateUser function received:", { userId, email }); // Debug log

  if (!email) {
    console.error("Email is required for user creation");
    throw new Error("Email is required for user creation");
  }

  const headers = {
    'X-Jwt-Token': token,
    'Content-Type': 'application/json',
  };

  const body = JSON.stringify({
    user_id: userId,
    email: email.trim() // Ensure email is trimmed
  });

  try {
    console.log("Sending request with body:", body); // Debug log
    
    const response = await fetch(url, {
      method: 'PUT',
      headers: headers,
      body: body,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Error: ${response.status} - ${response.statusText} - ${errorText}`);
    }

    const data = await response.json();
    console.log('User created successfully:', data);
    return data;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error; // Re-throw to handle in the calling function
  }
}


export async function updateUserProfile(
  userId: string, 
  profileData: {
    user_name?: string;
    first_name?: string;
    last_name?: string;
    // You can add more optional fields as needed
  }
): Promise<any> {
  const url = `https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/user/`;
  const token = 'X-Jwt-Token'; // Replace this with your actual JWT token if needed

  const headers = {
    'X-Jwt-Token': token,
    'Content-Type': 'application/json',
  };

  const body = JSON.stringify({
    user_id: userId,
    ...profileData
  });

  try {
    const response = await fetch(url, {
      method: 'PUT',
      headers: headers,
      body: body,
    });

    if (!response.ok) {
      throw new Error(`Error: ${response.status} - ${response.statusText}`);
    }

    const data = await response.json();
    console.log('User profile updated successfully:', data);
    return data;
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
}



export const fetchComments = async (entityId: string): Promise<CommentData[]> => {
  const response = await fetch(
    `${API_URL}/comments?entity_id=${entityId}`,
    {
      headers: {
        'Content-Type': 'application/json',
        'X-Jwt-Token': '',
      },
    }
  );

  if (!response.ok) throw new Error('Failed to fetch comments');

  const data: ApiResponseComment = await response.json();
  if (data.base_response.status === 'Success' && data.comments) {
    return data.comments.filter((comment) => comment.type === 'POST');
  }
  
  return [];
};

export const fetchCommentReplies = async (commentId: string): Promise<CommentData[]> => {
  const response = await fetch(
    `${API_URL}/comments?entity_id=${commentId}`,
    {
      headers: {
        'Content-Type': 'application/json',
        'X-Jwt-Token': '',
      },
    }
  );

  if (!response.ok) throw new Error('Failed to fetch replies');

  const data: ApiResponseComment = await response.json();
  if (data.base_response.status === 'Success' && data.comments) {
    return data.comments.filter((comment) => comment.type === 'COMMENT');
  }

  return [];
};

export const submitComment = async (
  userId: string,
  entityId: string,
  parentEntityId: string,
  type: 'POST' | 'COMMENT',
  description: string
): Promise<CommentData> => {
  const response = await fetch(`${API_URL}/comment/`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'X-Jwt-Token': '',
    },
    body: JSON.stringify({
      user_id: userId,
      entity_id: entityId,
      parent_entity_id: parentEntityId,
      type,
      description,
    }),
  });

  if (!response.ok) throw new Error('Failed to submit comment');

  const data = await response.json();
  if (data.base_response.status === 'Success') {
    return data.comments[0];
  }

  throw new Error(data.base_response.error_msg || 'Failed to submit comment');
};

export async function getUserPosts(userId: string): Promise<any> {
  const apiUrl = `https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/users/${userId}/posts/`;

  try {
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'X-Jwt-Token': 'your-jwt-token', // Replace 'your-jwt-token' with the actual JWT token.
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to fetch user posts:', error);
    throw error;
  }
}
