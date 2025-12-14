import { Slot, useRouter } from "expo-router";
import { useAuthenticator } from "@aws-amplify/ui-react-native";
import { useQuery } from "@tanstack/react-query";
import { useUserContext } from "../../../../context/UserContext";
import { getUserData, CreateUser } from "../../../../action/action";
import { useState, useEffect } from "react";
import { getCurrentUser, fetchAuthSession } from "aws-amplify/auth";
import { View } from "react-native";
import BanterLoader from "../../../../components/Loader/BanterLoader";

type UserState = {
  userId: string | null;
  email: string | null;
  given_name: string | null;
  family_name: string | null;
  picture: string | null;
};

export default function AuthLayout() {
  const router = useRouter();
  const { authStatus } = useAuthenticator((context) => [context.authStatus]);
  const { user, setUser } = useUserContext();

  const [authState, setAuthState] = useState<UserState>({
    userId: null,
    email: null,
    given_name: null,
    family_name: null,
    picture: null,
  });
  const [isContextUpdated, setIsContextUpdated] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function updateAuthState() {
      if (authStatus !== "authenticated") {
        if (isMounted) {
          setAuthState({
            userId: null,
            email: null,
            given_name: null,
            family_name: null,
            picture: null,
          });
          setIsContextUpdated(false);
        }
        return;
      }

      try {
        const session = await fetchAuthSession();
        const { userId } = await getCurrentUser();

        const idTokenPayload = session?.tokens?.idToken?.payload;

        if (isMounted) {
          setAuthState({
            userId,
            email: idTokenPayload?.email || null,
            given_name: idTokenPayload?.given_name || null,
            family_name: idTokenPayload?.family_name || null,
            picture: idTokenPayload?.picture || null,
          });
        }
      } catch (err) {
        console.error("Error fetching current user:", err);
        if (isMounted) {
          setAuthState({
            userId: null,
            email: null,
            given_name: null,
            family_name: null,
            picture: null,
          });
        }
      }
    }

    updateAuthState();
    return () => {
      isMounted = false;
    };
  }, [authStatus]);

  const {
    data: userData,
    isLoading,
    error,
    isSuccess,
  } = useQuery({
    queryKey: ["userData", authState.userId, authState.email],
    queryFn: async () => {
      if (!authState.userId || !authState.email) {
        throw new Error("Missing user authentication data");
      }

      let profile = await getUserData(authState.userId);

      if (!profile) {
        // If we have Google sign-in names, use them
        const googleNames = {
          first_name: authState.given_name || "",
          last_name: authState.family_name || "",
          user_name:
            authState.given_name && authState.family_name
              ? `${authState.given_name}${authState.family_name}`
              : "",
        };

        await CreateUser(authState.userId, authState.email);
        profile = await getUserData(authState.userId);
      }

      const updatedUser = {
        ...user,
        ...profile,
        user_id: authState.userId,
        email: authState.email,
        // Only update names if they exist in Google session and not already set
        first_name:
          profile?.first_name || authState.given_name || user.first_name || "",
        last_name:
          profile?.last_name || authState.family_name || user.last_name || "",
        user_name:
          profile?.user_name ||
          (authState.given_name && authState.family_name
            ? `${authState.given_name}${authState.family_name}`
            : user.user_name || ""),
        mediaUrl: authState.picture || user.mediaUrl,
        entityType: profile?.entityType || user.entityType || "USER",
      };

      setUser(updatedUser);
      //console.log(updatedUser);
      setIsContextUpdated(true);
      return updatedUser;
    },
    enabled:
      !!authState.userId && !!authState.email && authStatus === "authenticated",
    refetchOnWindowFocus: true,
    retry: 2,
    onError: (error) => {
      console.error("Error fetching user profile:", error);
      setIsContextUpdated(false);
    },
  });

  useEffect(() => {
    if (
      !(
        authStatus === "authenticated" &&
        isSuccess &&
        isContextUpdated &&
        userData &&
        user.user_id
      )
    ) {
      return;
    }

    const isProfileIncomplete =
      !userData.user_name?.length ||
      !userData.first_name?.length ||
      !userData.last_name?.length ||
      !user.phone_number?.length;

    const redirectPath = isProfileIncomplete
      ? "/(tabs)/pages/profile"
      : "/(tabs)/pages/protected/";

    const redirectTimeout = setTimeout(() => {
      router.push(redirectPath);
    }, 0);

    return () => redirectTimeout;
  }, [authStatus, isSuccess, isContextUpdated, userData]);

  const handleLoadComplete = () => {
    // Navigation will be handled by the existing useEffect that monitors auth state
    // This is just a placeholder for the loader's onLoadComplete callback
  };

  if (authStatus === "authenticated" && (isLoading || !isContextUpdated)) {
    return (
      <View style={{ flex: 1 }}>
        <BanterLoader onLoadComplete={handleLoadComplete} />
      </View>
    );
  }

  if (error) {
    console.error("Error in auth flow:", error);
    return (
      <View style={{ flex: 1 }}>
        <BanterLoader onLoadComplete={handleLoadComplete} />
      </View>
    );
  }

  return <Slot />;
}
