import { Stack } from "expo-router";

export default function UserProfileLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="[userId]"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}
