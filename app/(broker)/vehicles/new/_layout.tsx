import { Stack } from "expo-router";

export default function VehicleWizardLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        presentation: "modal",
      }}
    />
  );
}
