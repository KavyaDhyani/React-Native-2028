import { View, Text, useColorScheme } from "react-native";
import { Stack, DarkTheme, DefaultTheme, ThemeProvider } from "expo-router";
import { AnimatedSplashOverlay } from "@/components/animated-icon";

const RootLayout = () => {
  const colorScheme = useColorScheme(); // gets system default theme

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </ThemeProvider>
  );
};

export default RootLayout;
