import React, { useState } from "react";
import { router } from "expo-router";
import { EditProfileModal } from "../../../../components/Profile/RegisterProfile";

export default function ProfileCompletionScreen() {
  const [isEditModalVisible, setIsEditModalVisible] = useState(true);

  const handleProfileCompletion = () => {
    setIsEditModalVisible(false);
    router.replace("/(tabs)/pages/protected/");
  };

  return (
    <EditProfileModal
      visible={isEditModalVisible}
      onClose={() => handleProfileCompletion()}
    />
  );
}
