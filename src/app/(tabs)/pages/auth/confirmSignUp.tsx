import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
} from "react-native";
import { confirmSignUp, signIn } from "aws-amplify/auth";
import { Link, router, useLocalSearchParams } from "expo-router";

const ConfirmSignUp = () => {
  const { email, password } = useLocalSearchParams();
  const [username, setUsername] = useState(email || "");
  const [confirmationCode, setConfirmationCode] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (email) {
      setUsername(email);
    }
  }, [email]);

  const handleAutoSignIn = async () => {
    try {
      const { isSignedIn } = await signIn({
        username: email,
        password: password as string,
      });

      if (isSignedIn) {
        router.push("/(tabs)/pages/protected");
      }
    } catch (error) {
      console.error("Auto sign-in failed:", error);
      // If auto sign-in fails, redirect to sign-in page
      router.push("/pages/auth/sign-in");
    }
  };

  const handleConfirmSignUp = async () => {
    setError("");

    if (!username || !confirmationCode) {
      setError("Please enter both username and confirmation code");
      return;
    }

    try {
      const { isSignUpComplete, nextStep } = await confirmSignUp({
        username,
        confirmationCode,
      });

      if (isSignUpComplete) {
        if (password) {
          // If we have the password, attempt auto sign-in
          await handleAutoSignIn();
        } else {
          // Fallback to manual sign-in if no password is available
          router.push("/pages/auth/sign-in");
        }
      } else {
        setError(
          `Confirmation not complete. Next step: ${nextStep.signUpStep}`
        );
      }
    } catch (e) {
      setError(e.message || "An error occurred during confirmation");
    }
  };

  const handleResendConfirmationCode = async () => {
    try {
      //await resendSignUpConfirmationCode({ username });
      Alert.alert(
        "Code Resent",
        "A new confirmation code has been sent to your email."
      );
    } catch (e) {
      setError(e.message || "Failed to resend confirmation code");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Confirm Sign Up</Text>

      <TextInput
        style={styles.input}
        placeholder="Username (Email)"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        keyboardType="email-address"
        editable={!email} // Make field non-editable if email is passed
      />

      <TextInput
        style={styles.input}
        placeholder="Confirmation Code"
        value={confirmationCode}
        onChangeText={setConfirmationCode}
        keyboardType="numeric"
      />

      {error && <Text style={styles.errorText}>{error}</Text>}

      <TouchableOpacity style={styles.button} onPress={handleConfirmSignUp}>
        <Text style={styles.buttonText}>Confirm</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={handleResendConfirmationCode}>
        <Text style={styles.link}>Didn't receive a code? Resend</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    justifyContent: "center",
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  title: {
    fontFamily: "InterSemi",
    fontSize: 28,
    color: "#343a40",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ced4da",
    padding: 12,
    marginVertical: 10,
    backgroundColor: "white",
    borderRadius: 8,
  },
  button: {
    backgroundColor: "#7b57ef",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginVertical: 10,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  errorText: {
    color: "red",
    textAlign: "center",
    marginTop: 10,
  },
  link: {
    color: "#007bff",
    textAlign: "center",
    marginTop: 10,
  },
  signInContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
});

export default ConfirmSignUp;
