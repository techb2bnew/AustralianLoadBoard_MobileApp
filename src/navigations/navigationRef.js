import { createNavigationContainerRef } from "@react-navigation/native";

// Lets code outside a screen (push notification taps) move the app to a screen.
export const navigationRef = createNavigationContainerRef();
