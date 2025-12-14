import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import { fetchMediaData } from "../action/action";

// Define the types for User and BaseResponse (same as your initial types)
interface BaseResponse {
  status: string;
  error_code: string;
  error_msg: string;
}

interface User {
  user_id: string;
  user_name: string;
  name_prefix?: string;
  first_name?: string;
  middle_name?: string;
  last_name?: string;
  email?: string;
  country_code?: string;
  phone_number?: string;
  gender?: string;
  date_of_birth?: string;
  email_verified?: boolean;
  phone_number_verified?: boolean;
  follower_count?: number;
  following_count?: number;
  subscriber_count?: number;
  base_response?: BaseResponse;
  mediaUrl?: string | null;
  entityType?: string;
}

interface UserContextType {
  user: User;
  setUser: (newUser: User) => void;
  updateUserInDb: (updatedUser?: User) => Promise<void>;
  fetchUserMediaUrl: () => void;
  clearUser: () => void;
  isLoading: boolean; // Add loading state
}

const DEFAULT_AVATAR =
  "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg";

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const initialUserState: User = {
    user_id: "",
    user_name: "",
    name_prefix: "",
    first_name: "",
    middle_name: "",
    last_name: "",
    email: "",
    country_code: "",
    phone_number: "",
    gender: "",
    date_of_birth: "",
    email_verified: false,
    phone_number_verified: false,
    follower_count: 0,
    following_count: 0,
    subscriber_count: 0,
    base_response: {
      status: "Succeed",
      error_code: "000000",
      error_msg: "",
    },
    mediaUrl: null, // Start with null to differentiate from default
    entityType: "USER",
  };

  const [user, setUserState] = useState<User>(initialUserState);
  const [isLoading, setIsLoading] = useState<boolean>(false); // Add loading state

  const setUser = (newUser: User) => {
    // Ensure mediaUrl is not undefined
    const safeUser = {
      ...newUser,
      mediaUrl: newUser.mediaUrl || null,
    };
    setUserState(safeUser);
  };

  const updateUserInDb = async (updatedUser?: User) => {
    try {
      const userToUpdate = { ...(updatedUser || user) };
      delete userToUpdate.email;
      delete userToUpdate.mediaUrl;
      delete userToUpdate.base_response;
      delete userToUpdate.entityType;

      const url = "https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/user/";
      const headers = {
        "X-Jwt-Token": "your-jwt-token",
        "Content-Type": "application/json",
      };

      const response = await fetch(url, {
        method: "PUT",
        headers,
        body: JSON.stringify(userToUpdate),
      });

      const data = await response.json();
      if (response.ok) {
        //  console.log("User updated successfully:", data);
      } else {
        console.error("Error updating user:", data);
      }
    } catch (error) {
      console.error("Failed to update user in database:", error);
    }
  };

  const clearUser = () => {
    setUserState(initialUserState);
  };

  const fetchUserMediaUrl = async () => {
    if (user.user_id) {
      setIsLoading(true); // Set loading to true
      try {
        //console.log("Fetching media URL for user:", user.user_id);
        const mediaUrlself = await fetchMediaData(user.user_id, "USER");
        // console.log("Fetched Media URL:", mediaUrlself);

        if (mediaUrlself) {
          setUserState((prevUser) => ({
            ...prevUser,
            mediaUrl: mediaUrlself,
          }));
        } else {
          // Explicitly set to null if no media URL found
          setUserState((prevUser) => ({
            ...prevUser,
            mediaUrl: null,
          }));
        }
      } catch (error) {
        console.error("Failed to fetch user media URL:", error);
        // Ensure mediaUrl is null on error
        setUserState((prevUser) => ({
          ...prevUser,
          mediaUrl: null,
        }));
      } finally {
        setIsLoading(false); // Set loading to false
      }
    }
  };

  // Getter for mediaUrl that always returns a valid image URL
  const getMediaUrl = () => {
    return user.mediaUrl || DEFAULT_AVATAR;
  };

  useEffect(() => {
    fetchUserMediaUrl();
  }, [user.user_id]); // Automatically fetch media URL when `user_id` changes

  return (
    <UserContext.Provider
      value={{
        user: {
          ...user,
          mediaUrl: getMediaUrl(),
        },
        setUser,
        updateUserInDb,
        fetchUserMediaUrl,
        clearUser,
        isLoading, // Provide loading state to context
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUserContext = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUserContext must be used within a UserProvider");
  }
  return context;
};
