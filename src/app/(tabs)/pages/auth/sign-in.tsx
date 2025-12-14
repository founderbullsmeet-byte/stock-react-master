import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from "react-native";
import { signIn, signInWithRedirect } from "aws-amplify/auth";
import { Link } from "expo-router";
// import Icon from "react-native-vector-icons/MaterialIcons";
import AntDesign from "@expo/vector-icons/AntDesign";

const SignIn = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const onSignInPressed = async () => {
    if (isLoading) return;

    setError("");
    setIsLoading(true);
    try {
      const { isSignedIn, nextStep } = await signIn({
        username: email,
        password,
      });
      if (isSignedIn) {
        // Navigate to the protected page
      } else {
        setError("Authentication failed: " + nextStep.signInStep);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialSignIn = async (provider) => {
    if (isLoading) return;

    setIsLoading(true);
    try {
      await signInWithRedirect({
        provider,
        customState: "mobile-redirect",
      });
    } catch (error) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle =
    "border border-gray-300 rounded-xl px-4 py-3.5 bg-white mb-4 text-base";
  const socialButtonStyle =
    "flex-row items-center flex-1  justify-center bg-white border border-gray-300 rounded-xl py-3.5 mb-4 shadow-sm";

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-gray-50"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        className="px-6"
      >
        <View className="flex-1 justify-center py-8">
          <View className="mb-8">
            <Text
              className="text-3xl font-bold text-gray-900 text-center"
              style={{
                fontFamily: "Montserrat_500Medium",
              }}
            >
              Welcome Back
            </Text>
            <Text
              className="text-base text-gray-600 text-center mt-2"
              style={{
                fontFamily: "Montserrat_500Medium",
              }}
            >
              Sign in to continue to your account
            </Text>
          </View>

          <View className="space-y-4">
            <View>
              <Text
                className="text-sm font-medium text-gray-700 mb-1.5"
                style={{
                  fontFamily: "Montserrat_600SemiBold",
                }}
              >
                Email Address
              </Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="john@example.com"
                className={inputStyle}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                style={{
                  fontFamily: "Montserrat_500Medium",
                }}
              />
            </View>

            <View>
              <Text
                className="text-sm font-medium text-gray-700 mb-1.5"
                style={{
                  fontFamily: "Montserrat_600SemiBold",
                }}
              >
                Password
              </Text>
              <View className="relative">
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  secureTextEntry={!isPasswordVisible}
                  className={inputStyle}
                  autoComplete="password"
                  style={{
                    fontFamily: "Montserrat_500Medium",
                  }}
                />
                <TouchableOpacity
                  onPress={() => setIsPasswordVisible((prev) => !prev)}
                  className="absolute right-4 top-4"
                >
                  {/* <Icon
                    name={isPasswordVisible ? "visibility" : "visibility-off"}
                    size={22}
                    color="#6b7280"
                  /> */}
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              className={`bg-custom-violet rounded-xl py-3.5 ${
                isLoading ? "opacity-70" : ""
              }`}
              onPress={onSignInPressed}
              disabled={isLoading}
            >
              <Text
                className="text-white text-center font-semibold text-lg"
                style={{
                  fontFamily: "Montserrat_700Bold",
                }}
              >
                {isLoading ? "Signing in..." : "Sign In"}
              </Text>
            </TouchableOpacity>

            <View className="flex-row items-center my-6">
              <View className="flex-1 h-px bg-gray-300" />
              <Text
                className="px-4 text-gray-500 font-medium"
                style={{
                  fontFamily: "Montserrat_500Medium",
                }}
              >
                Or continue with
              </Text>
              <View className="flex-1 h-px bg-gray-300" />
            </View>

            <View className="flex-row justify-between gap-5">
              <TouchableOpacity
                className={socialButtonStyle}
                onPress={() => handleSocialSignIn("Google")}
                disabled={isLoading}
              >
                <Image
                  source={{
                    uri: "https://cdn1.iconfinder.com/data/icons/google-s-logo/150/Google_Icons-09-1024.png",
                  }}
                  className="w-8 h-8"
                />
                <Text
                  className="ml-3 text-gray-800 font-semibold text-base"
                  style={{
                    fontFamily: "Montserrat_500Medium",
                  }}
                >
                  Google
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className={socialButtonStyle}
                onPress={() => handleSocialSignIn("Facebook")}
                disabled={isLoading}
              >
                <Image
                  source={{
                    uri: "https://static.vecteezy.com/system/resources/previews/018/930/476/non_2x/facebook-logo-facebook-icon-transparent-free-png.png",
                  }}
                  className="w-8 h-8"
                />
                <Text
                  className="ml-3 text-gray-800 font-semibold text-base"
                  style={{
                    fontFamily: "Montserrat_500Medium",
                  }}
                >
                  Facebook
                </Text>
              </TouchableOpacity>
            </View>

            {error && (
              <Text
                className="text-red-600 text-center text-sm mt-2"
                style={{
                  fontFamily: "Montserrat_500Medium",
                }}
              >
                {error}
              </Text>
            )}
          </View>

          <View className="mt-8 flex-row justify-center">
            <Text
              className="text-gray-600"
              style={{
                fontFamily: "Montserrat_500Medium",
              }}
            >
              Don't have an account?{" "}
            </Text>
            <Link
              href="/pages/auth/sign-up"
              className="text-blue-600 font-semibold"
            >
              Sign up
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default SignIn;
