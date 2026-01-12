import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { VolunteerProvider } from "../src/context/VolunteerContext";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <VolunteerProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="shelter/[id]"
            options={{
              headerShown: true,
              headerTitle: "Shelter Details",
              headerBackTitle: "Back",
            }}
          />
          <Stack.Screen
            name="profile/edit"
            options={{
              headerShown: true,
              headerTitle: "Edit Profile",
              headerBackTitle: "Back",
              presentation: "modal",
            }}
          />
        </Stack>
      </VolunteerProvider>
    </SafeAreaProvider>
  );
}
