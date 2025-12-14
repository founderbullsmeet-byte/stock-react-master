import React, { useState, useEffect, useRef } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
  SafeAreaView,
  StatusBar,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useUserContext } from "../../context/UserContext";
import * as ImageManipulator from "expo-image-manipulator";
import * as FileSystem from "expo-file-system";
import DateTimePicker from "@react-native-community/datetimepicker";

export const EditProfileModal = ({ visible, onClose }) => {
  const { user, setUser, updateUserInDb, fetchUserMediaUrl } = useUserContext();
  const [selectedImage, setSelectedImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [otp, setOtp] = useState("");
  const [originalPhoneNumber, setOriginalPhoneNumber] = useState("");
  const [otpInputRef, setOtpInputRef] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const scrollViewRef = useRef(null);
  const [formData, setFormData] = useState({
    userId: user.user_id,
    userName: "",
    firstName: "",
    lastName: "",
    phoneNumber: "",
    gender: "",
    dateOfBirth: "",
    countryCode: "",
  });

  const [errors, setErrors] = useState({
    userName: false,
    firstName: false,
    lastName: false,
    phoneNumber: false,
  });

  const isFormValid = () => {
    return (
      formData.userName.trim() !== "" &&
      formData.firstName.trim() !== "" &&
      formData.lastName.trim() !== "" &&
      formData.phoneNumber.trim() !== "" &&
      formData.gender.trim() !== "" &&
      formData.dateOfBirth.trim() !== ""
    );
  };

  useEffect(() => {
    if (visible) {
      setFormData({
        userId: user.user_id,
        userName: user.user_name || "",
        firstName: user.first_name || "",
        lastName: user.last_name || "",
        phoneNumber: user.phone_number || "",
        gender: user.gender || "",
        dateOfBirth: user.date_of_birth || "",
        countryCode: user.country_code || "",
      });
      setOriginalPhoneNumber(user.phone_number || "");
      setShowOtpInput(false);
      setOtp("");
      setErrors({
        userName: false,
        firstName: false,
        lastName: false,
        phoneNumber: false,
      });
    }
  }, [visible, user]);

  const handleChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: value.trim() === "",
    }));

    if (name === "phoneNumber" && value !== originalPhoneNumber) {
      setShowOtpInput(true);
    }
  };

  const verifyOtp = () => {
    if (otp === "1234") {
      return true;
    }
    Alert.alert("Invalid OTP", "Please enter the correct OTP");
    return false;
  };

  const createCircularMask = async (imageUri, size) => {
    // Create SVG circle mask
    const svgMask = `
      <svg width="${size}" height="${size}">
        <circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="black"/>
      </svg>
    `;

    // Save SVG mask temporarily
    const maskPath = `${FileSystem.cacheDirectory}mask.svg`;
    await FileSystem.writeAsStringAsync(maskPath, svgMask);

    return maskPath;
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        "Permission Needed",
        "Sorry, we need camera roll permissions to make this work!"
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1], // Force square aspect ratio
      quality: 1, // Keep high quality for manipulation
    });

    if (!result.canceled) {
      try {
        // Step 1: Resize to square
        const squareSize = 400; // Set desired size
        const squareImage = await ImageManipulator.manipulateAsync(
          result.assets[0].uri,
          [{ resize: { width: squareSize, height: squareSize } }],
          { format: ImageManipulator.SaveFormat.PNG }
        );

        // Step 2: Create and apply circular mask
        const maskPath = await createCircularMask(squareImage.uri, squareSize);

        const circularImage = await ImageManipulator.manipulateAsync(
          squareImage.uri,
          [],
          {
            format: ImageManipulator.SaveFormat.PNG,
            compress: 0.8,
            base64: false,
          }
        );

        setSelectedImage(circularImage);

        // Clean up temporary mask file
        await FileSystem.deleteAsync(maskPath).catch(() => {});
      } catch (error) {
        console.error("Error processing image:", error);
        Alert.alert("Error", "Failed to process the image");
      }
    }
  };

  const uploadImage = async () => {
    if (!selectedImage) return null;

    const formData = new FormData();
    formData.append("images", {
      uri: selectedImage.uri,
      type: "image/png", // Changed to PNG for better quality
      name: "profile-image.png",
    });

    formData.append(
      "payload",
      JSON.stringify({
        entity_id: user.user_id,
        entity_type: "USER",
      })
    );

    try {
      const response = await fetch(
        "https://e5cemqzmmp.us-east-1.awsapprunner.com/v1/images/",
        {
          method: "PUT",
          headers: {
            "X-Jwt-Token": "your-jwt-token",
            "Content-Type": "multipart/form-data",
          },
          body: formData,
        }
      );

      if (response.ok) {
        //  console.log("response ok 11111111111111111111111");
      } else {
        console.error("Image upload failed");
      }
    } catch (error) {
      console.error("Error uploading image:", error);
    }
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === "ios"); // Hide the picker on Android after selection
    if (selectedDate) {
      const formattedDate = selectedDate.toISOString().split("T")[0]; // Format as YYYY-MM-DD
      handleChange("dateOfBirth", formattedDate);
    }
  };

  const showDatePickerModal = () => {
    setShowDatePicker(true);

    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const formatDateForDisplay = (dateString) => {
    if (!dateString) return "Select Date of Birth";
    const [year, month, day] = dateString.split("-");
    return `${month}/${day}/${year}`; // Display as MM/DD/YYYY for better readability
  };

  const handleSubmit = async () => {
    // Validate Date of Birth format (YYYY-MM-DD)
    const dobRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dobRegex.test(formData.dateOfBirth)) {
      Alert.alert(
        "Invalid Date of Birth",
        "Please enter the Date of Birth in the format YYYY-MM-DD"
      );
      return;
    }

    // Additional check for valid dates
    const [year, month, day] = formData.dateOfBirth.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      Alert.alert(
        "Invalid Date",
        "Please enter a valid date in the format YYYY-MM-DD"
      );
      return;
    }

    if (formData.phoneNumber !== originalPhoneNumber && !otp) {
      Alert.alert(
        "OTP Required",
        "Please enter the OTP to verify your phone number"
      );
      otpInputRef?.focus();
      return;
    }

    if (formData.phoneNumber !== originalPhoneNumber && !verifyOtp()) {
      otpInputRef?.focus();
      return;
    }

    setIsLoading(true);
    try {
      if (selectedImage) {
        await uploadImage();
      }

      const updatedUser = {
        ...user,
        user_name: formData.userName,
        first_name: formData.firstName,
        last_name: formData.lastName,
        phone_number: formData.phoneNumber,
        gender: formData.gender,
        date_of_birth: formData.dateOfBirth,
        country_code: formData.countryCode,
      };
      setUser(updatedUser);
      onClose();

      await updateUserInDb(updatedUser);
      if (selectedImage) {
        await fetchUserMediaUrl();
      }
      onClose();
    } catch (error) {
      console.error("Error saving profile:", error);
      Alert.alert("Error", "Failed to save profile changes");
    } finally {
      setTimeout(() => {
        setIsLoading(false);
      }, 100);
    }
  };

  const LoadingOverlay = () => (
    <View style={styles.loadingOverlay}>
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Saving changes...</Text>
      </View>
    </View>
  );

  const ProfileImageSection = () => (
    <View style={styles.profileImageSection}>
      <Image
        source={{ uri: selectedImage?.uri || user.mediaUrl }}
        style={styles.profileImage}
      />
      <TouchableOpacity onPress={pickImage} style={styles.changePhotoButton}>
        <Text style={styles.changePhotoText}>Upload Photo</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
    >
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" />
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.container}
        >
          <View style={styles.header}>
            <Text style={styles.headerText}>Register</Text>
            <TouchableOpacity
              onPress={handleSubmit}
              style={[
                styles.saveButton,
                !isFormValid() && styles.disabledButton,
              ]}
              disabled={isLoading || !isFormValid()}
            ></TouchableOpacity>
          </View>

          <ScrollView
            ref={scrollViewRef}
            style={styles.formContainer}
            showsVerticalScrollIndicator={false}
          >
            <ProfileImageSection />

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Basic Information</Text>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Username *</Text>
                <TextInput
                  style={[styles.input, errors.userName && styles.inputError]}
                  value={formData.userName}
                  onChangeText={(value) => handleChange("userName", value)}
                  placeholder="Enter username"
                  placeholderTextColor="#999"
                />
                {errors.userName && (
                  <Text style={styles.errorText}>Username is required</Text>
                )}
              </View>

              <View style={styles.row}>
                <View style={[styles.inputGroup, styles.halfWidth]}>
                  <Text style={styles.label}>First Name *</Text>
                  <TextInput
                    style={[
                      styles.input,
                      errors.firstName && styles.inputError,
                    ]}
                    value={formData.firstName}
                    onChangeText={(value) => handleChange("firstName", value)}
                    placeholder="Enter first name"
                    placeholderTextColor="#999"
                  />
                  {errors.firstName && (
                    <Text style={styles.errorText}>First name is required</Text>
                  )}
                </View>

                <View style={[styles.inputGroup, styles.halfWidth]}>
                  <Text style={styles.label}>Last Name *</Text>
                  <TextInput
                    style={[styles.input, errors.lastName && styles.inputError]}
                    value={formData.lastName}
                    onChangeText={(value) => handleChange("lastName", value)}
                    placeholder="Enter last name"
                    placeholderTextColor="#999"
                  />
                  {errors.lastName && (
                    <Text style={styles.errorText}>Last name is required</Text>
                  )}
                </View>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Contact Information</Text>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Phone Number *</Text>
                <TextInput
                  style={[
                    styles.input,
                    errors.phoneNumber && styles.inputError,
                  ]}
                  value={formData.phoneNumber}
                  onChangeText={(value) => handleChange("phoneNumber", value)}
                  placeholder="Enter phone number"
                  keyboardType="phone-pad"
                  placeholderTextColor="#999"
                />
                {errors.phoneNumber && (
                  <Text style={styles.errorText}>Phone number is required</Text>
                )}
              </View>

              {showOtpInput && (
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Enter OTP</Text>
                  <TextInput
                    ref={(ref) => setOtpInputRef(ref)}
                    style={styles.input}
                    value={otp}
                    onChangeText={setOtp}
                    placeholder="Enter OTP (1234)"
                    keyboardType="numeric"
                    maxLength={4}
                    placeholderTextColor="#999"
                  />
                </View>
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Personal Information</Text>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Gender</Text>
                <View style={styles.genderContainer}>
                  {["male", "female", "other"].map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.genderOption,
                        formData.gender === option &&
                          styles.genderOptionSelected,
                      ]}
                      onPress={() => handleChange("gender", option)}
                    >
                      <Text
                        style={[
                          styles.genderOptionText,
                          formData.gender === option &&
                            styles.genderOptionTextSelected,
                        ]}
                      >
                        {option.charAt(0).toUpperCase() + option.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View
                style={[
                  styles.inputGroup,
                  { marginBottom: showDatePicker ? 16 : 16 },
                ]}
              >
                <Text style={styles.label}>Date of Birth</Text>
                <TouchableOpacity onPress={showDatePickerModal}>
                  <Text style={styles.dateInput}>
                    {formatDateForDisplay(formData.dateOfBirth)}
                  </Text>
                </TouchableOpacity>
                {showDatePicker && (
                  <DateTimePicker
                    value={new Date(formData.dateOfBirth || Date.now())}
                    mode="date"
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={handleDateChange}
                  />
                )}
              </View>
            </View>
            <View style={styles.bottomPadding} />
          </ScrollView>
          <View style={styles.continueButtonContainer}>
            <TouchableOpacity
              onPress={handleSubmit}
              style={[
                styles.continueButton,
                !isFormValid() && styles.disabledButton,
              ]}
              disabled={isLoading || !isFormValid()}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.continueButtonText}>Continue</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  dateInput: {
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: "#000",
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    paddingBottom: 100, // Ensure content doesn't hide behind button
  },
  bottomPadding: {
    height: 60,
  },
  continueButtonContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E5E5",
    paddingBottom: Platform.OS === "ios" ? 16 : 16, // Account for iPhone home indicator
  },
  continueButton: {
    backgroundColor: "#007AFF",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  continueButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
    fontFamily: "Montserrat_500Medium",
  },
  inputError: {
    borderColor: "#FF3B30",
  },
  errorText: {
    color: "#FF3B30",
    fontSize: 12,
    marginTop: 4,
    fontFamily: "Montserrat_500Medium",
  },
  disabledButton: {
    opacity: 0.5,
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },
  loadingContainer: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
    fontFamily: "Montserrat_500Medium",
  },
  disabledText: {
    opacity: 0.5,
  },
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
    backgroundColor: "#FFFFFF",
  },
  headerText: {
    fontSize: 17,
    fontWeight: "600",
    color: "#000",
    fontFamily: "Montserrat_500Medium",
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 17,
    color: "#007AFF",
  },
  saveButton: {
    padding: 8,
  },
  saveButtonText: {
    fontSize: 17,
    color: "#007AFF",
    fontWeight: "600",
  },
  formContainer: {
    flex: 1,
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#000",
    marginBottom: 16,
    fontFamily: "Montserrat_500Medium",
  },
  inputGroup: {
    marginBottom: 16,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: -8,
  },
  halfWidth: {
    flex: 1,
    marginHorizontal: 8,
  },
  label: {
    fontSize: 15,
    marginBottom: 8,
    color: "#666",
    fontWeight: "500",
    fontFamily: "Montserrat_500Medium",
  },
  input: {
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: "#000",
    backgroundColor: "#FFFFFF",
  },
  genderContainer: {
    flexDirection: "row",
    marginHorizontal: -4,
    fontFamily: "Montserrat_500Medium",
  },
  genderOption: {
    flex: 1,
    marginHorizontal: 4,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 8,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    fontFamily: "Montserrat_500Medium",
  },
  genderOptionSelected: {
    backgroundColor: "#007AFF",
    borderColor: "#007AFF",
  },
  genderOptionText: {
    fontSize: 16,
    color: "#000",
    fontFamily: "Montserrat_500Medium",
  },
  genderOptionTextSelected: {
    color: "#FFFFFF",
  },
  profileImageSection: {
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 12,
  },
  changePhotoButton: {
    padding: 8,
  },
  changePhotoText: {
    color: "#007AFF",
    fontSize: 16,
    fontWeight: "600",
    fontFamily: "Montserrat_500Medium",
  },
});
