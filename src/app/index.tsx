import { useRouter } from "expo-router";
import { View, StyleSheet } from "react-native";
import { LogBox } from "react-native";
import BanterLoader from "../components/Loader/BanterLoader";

LogBox.ignoreAllLogs(); // Suppress all warnings

export default function Home() {
  const router = useRouter();

  const handleLoadComplete = () => {
    // Navigate to the next screen
    router.push({
      pathname: "/(tabs)/pages/protected/",
      params: { skipLoading: "true" },
    });
  };

  return (
    <View style={styles.container}>
      <BanterLoader onLoadComplete={handleLoadComplete} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
