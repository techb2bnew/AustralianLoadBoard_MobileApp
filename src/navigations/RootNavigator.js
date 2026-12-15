import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Splash from "../screens/Auth/Splash";
import Login from "../screens/Auth/Login";
import Signup from "../screens/Auth/Signup";
import ForgotPassword from "../screens/Auth/ForgotPassword";
import PendingApproval from "../screens/Auth/PendingApproval";
import { ROUTES } from "../constants/constant";

const Stack = createNativeStackNavigator();

const RootNavigator = () => (
  <NavigationContainer>
    <Stack.Navigator initialRouteName={ROUTES.SPLASH} screenOptions={{ headerShown: false }}>
      <Stack.Screen name={ROUTES.SPLASH} component={Splash} options={{ animation: "fade" }} />
      <Stack.Screen name={ROUTES.LOGIN} component={Login} options={{ animation: "fade" }} />
      <Stack.Screen name={ROUTES.SIGNUP} component={Signup} />
      <Stack.Screen name={ROUTES.FORGOT} component={ForgotPassword} />
      <Stack.Screen name={ROUTES.PENDING} component={PendingApproval} options={{ animation: "fade", gestureEnabled: false }} />
    </Stack.Navigator>
  </NavigationContainer>
);

export default RootNavigator;
