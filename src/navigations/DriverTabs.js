import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { TabBar } from "../components/common";
import DriverHome from "../screens/Driver/DriverHome";
import MyJobs from "../screens/Carrier/MyJobs";
import SenderProfile from "../screens/Sender/SenderProfile";
import { TEXT } from "../constants/constant";

const Tab = createBottomTabNavigator();
const T = TEXT.driver.tabs;
const ICONS = {
  DriverHome: ["home-outline", "home"],
  MyJobs: ["briefcase-outline", "briefcase"],
  SenderProfile: ["person-outline", "person"],
};

// Bottom tabs for an approved driver
const DriverTabs = ({ route }) => (
  <Tab.Navigator initialRouteName="DriverHome" tabBar={(props) => <TabBar {...props} icons={ICONS} />} screenOptions={{ headerShown: false }}>
    <Tab.Screen name="DriverHome" component={DriverHome} initialParams={route.params} options={{ title: T.home }} />
    <Tab.Screen name="MyJobs" component={MyJobs} initialParams={{ driver: true }} options={{ title: T.jobs }} />
    <Tab.Screen name="SenderProfile" component={SenderProfile} options={{ title: T.profile }} />
  </Tab.Navigator>
);

export default DriverTabs;
