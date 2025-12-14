import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { signUp } from "aws-amplify/auth";
import { Link, router } from "expo-router";
import Icon from "react-native-vector-icons/MaterialIcons";

const SignUp = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(false);

  // Password validation states
  const [passwordValidation, setPasswordValidation] = useState({
    length: false,
    number: false,
    special: false,
    capital: false,
    match: false,
  });

  // Email validation
  const [isEmailValid, setIsEmailValid] = useState(false);

  // Check if form is valid
  const isFormValid = () => {
    return (
      isEmailValid &&
      Object.values(passwordValidation).every((value) => value === true)
    );
  };

  // Validate email
  useEffect(() => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    setIsEmailValid(emailRegex.test(email));
  }, [email]);

  // Validate password in real-time
  useEffect(() => {
    setPasswordValidation({
      length: password.length >= 8,
      number: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
      capital: /[A-Z]/.test(password),
      match: password === confirmPassword && password !== "",
    });
  }, [password, confirmPassword]);

  const onSignUpPressed = async () => {
    if (isLoading || !isFormValid()) return;

    setIsLoading(true);
    try {
      const { nextStep } = await signUp({
        username: email,
        password,
        options: {
          userAttributes: {},
          autoSignIn: true,
        },
      });
      if (nextStep.signUpStep === "CONFIRM_SIGN_UP") {
        router.push({
          pathname: "/(tabs)/pages/auth/confirmSignUp",
          params: {
            email: email,
            password: password, // Pass password as a parameter
          },
        });
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  const renderValidationItem = (label, isValid) => (
    <View className="flex-row items-center space-x-2">
      <Icon
        name={isValid ? "check-circle" : "cancel"}
        size={16}
        color={isValid ? "#10B981" : "#EF4444"}
      />
      <Text
        className={`text-sm ${isValid ? "text-green-600" : "text-red-500"}`}
        style={{ fontFamily: "Montserrat_500Medium" }}
      >
        {label}
      </Text>
    </View>
  );

  const inputStyle =
    "border border-gray-300 rounded-xl px-4 py-3.5 bg-white mb-4 text-base";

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
              Create Account
            </Text>
            <Text
              className="text-base text-gray-600 text-center mt-2"
              style={{
                fontFamily: "Montserrat_500Medium",
              }}
            >
              Sign up to get started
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
                className={`${inputStyle} ${
                  email && !isEmailValid ? "border-red-500" : ""
                }`}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                style={{
                  fontFamily: "Montserrat_500Medium",
                }}
              />
              {email && !isEmailValid && (
                <Text
                  className="text-red-500 text-sm mb-2"
                  style={{ fontFamily: "Montserrat_500Medium" }}
                >
                  Please enter a valid email address
                </Text>
              )}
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
                  <Icon
                    name={isPasswordVisible ? "visibility" : "visibility-off"}
                    size={22}
                    color="#6b7280"
                  />
                </TouchableOpacity>
              </View>

              {/* Password validation checklist */}
              {password.length > 0 ? (
                <View className="space-y-1 mb-4">
                  {renderValidationItem(
                    "At least 8 characters",
                    passwordValidation.length
                  )}
                  {renderValidationItem(
                    "Contains a number",
                    passwordValidation.number
                  )}
                  {renderValidationItem(
                    "Contains a special character",
                    passwordValidation.special
                  )}
                  {renderValidationItem(
                    "Contains a capital letter",
                    passwordValidation.capital
                  )}
                </View>
              ) : null}
            </View>

            <View>
              <Text
                className="text-sm font-medium text-gray-700 mb-1.5"
                style={{
                  fontFamily: "Montserrat_600SemiBold",
                }}
              >
                Confirm Password
              </Text>
              <View className="relative">
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Confirm your password"
                  secureTextEntry={!isConfirmPasswordVisible}
                  className={`${inputStyle} ${
                    confirmPassword && !passwordValidation.match
                      ? "border-red-500"
                      : ""
                  }`}
                  autoComplete="password"
                  style={{
                    fontFamily: "Montserrat_500Medium",
                  }}
                />
              </View>
              {confirmPassword && !passwordValidation.match && (
                <Text
                  className="text-red-500 text-sm mb-2"
                  style={{ fontFamily: "Montserrat_500Medium" }}
                >
                  Passwords do not match
                </Text>
              )}
            </View>

            <TouchableOpacity
              className={`bg-custom-violet rounded-xl py-3.5 ${
                !isFormValid() || isLoading ? "opacity-50" : ""
              }`}
              onPress={onSignUpPressed}
              disabled={!isFormValid() || isLoading}
            >
              <Text
                className="text-white text-center font-semibold text-lg"
                style={{
                  fontFamily: "Montserrat_700Bold",
                }}
              >
                {isLoading ? "Creating Account..." : "Sign Up"}
              </Text>
            </TouchableOpacity>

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
              Already have an account?{" "}
            </Text>
            <Link
              href="/pages/auth/sign-in"
              className="text-blue-600 font-semibold"
            >
              Sign in
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default SignUp;
