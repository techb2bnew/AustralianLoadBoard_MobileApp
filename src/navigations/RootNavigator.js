import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Splash from "../screens/Auth/Splash";
import Login from "../screens/Auth/Login";
import Signup from "../screens/Auth/Signup";
import ForgotPassword from "../screens/Auth/ForgotPassword";
import PendingApproval from "../screens/Auth/PendingApproval";
import Documents from "../screens/Auth/Documents";
import Home from "../screens/Common/Home";
import BrokerTabs from "./BrokerTabs";
import CarrierTabs from "./CarrierTabs";
import DriverTabs from "./DriverTabs";
import PostLoad from "../screens/Sender/PostLoad";
import SenderTabs from "./SenderTabs";
import LoadDetail from "../screens/Sender/LoadDetail";
import EditProfile from "../screens/Sender/EditProfile";
import PrivacyPolicy from "../screens/Sender/PrivacyPolicy";
import Notifications from "../screens/Common/Notifications";
import ReportProblem from "../screens/Sender/ReportProblem";
import MyReports from "../screens/Sender/MyReports";
import LoadHistory from "../screens/Sender/LoadHistory";
import { ROUTES } from "../constants/constant";
import { navigationRef } from "./navigationRef";

const Stack = createNativeStackNavigator();

const RootNavigator = () => (
  <NavigationContainer ref={navigationRef}>
    <Stack.Navigator initialRouteName={ROUTES.SPLASH} screenOptions={{ headerShown: false }}>
      <Stack.Screen name={ROUTES.SPLASH} component={Splash} options={{ animation: "fade" }} />
      <Stack.Screen name={ROUTES.LOGIN} component={Login} options={{ animation: "fade" }} />
      <Stack.Screen name={ROUTES.SIGNUP} component={Signup} />
      <Stack.Screen name={ROUTES.FORGOT} component={ForgotPassword} />
      <Stack.Screen name={ROUTES.PENDING} component={PendingApproval} options={{ animation: "fade", gestureEnabled: false }} />
      <Stack.Screen name={ROUTES.DOCUMENTS} component={Documents} options={{ animation: "slide_from_right" }} />
      <Stack.Screen name={ROUTES.SENDER_TABS} component={SenderTabs} options={{ animation: "fade", gestureEnabled: false }} />
      <Stack.Screen name={ROUTES.LOAD_DETAIL} component={LoadDetail} options={{ animation: "slide_from_right" }} />
      <Stack.Screen name={ROUTES.EDIT_PROFILE} component={EditProfile} options={{ animation: "slide_from_right" }} />
      <Stack.Screen name={ROUTES.NOTIFICATIONS} component={Notifications} options={{ animation: "slide_from_right" }} />
      <Stack.Screen name={ROUTES.PRIVACY} component={PrivacyPolicy} options={{ animation: "slide_from_right" }} />
      <Stack.Screen name={ROUTES.REPORT} component={ReportProblem} options={{ animation: "slide_from_right" }} />
      <Stack.Screen name={ROUTES.MY_REPORTS} component={MyReports} options={{ animation: "slide_from_right" }} />
      <Stack.Screen name={ROUTES.LOAD_HISTORY} component={LoadHistory} options={{ animation: "slide_from_right" }} />
      <Stack.Screen name={ROUTES.BROKER_TABS} component={BrokerTabs} options={{ animation: "fade", gestureEnabled: false }} />
      <Stack.Screen name="PostLoadFull" component={PostLoad} options={{ animation: "slide_from_bottom" }} />
      <Stack.Screen name={ROUTES.CARRIER_TABS} component={CarrierTabs} options={{ animation: "fade", gestureEnabled: false }} />
      <Stack.Screen name={ROUTES.DRIVER_TABS} component={DriverTabs} options={{ animation: "fade", gestureEnabled: false }} />
      <Stack.Screen name={ROUTES.HOME} component={Home} options={{ animation: "fade", gestureEnabled: false }} />
    </Stack.Navigator>
  </NavigationContainer>
);

export default RootNavigator;
