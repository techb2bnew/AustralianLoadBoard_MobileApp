import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { TabBar } from "../components/common";
import CarrierHome from "../screens/Carrier/CarrierHome";
import MyJobs from "../screens/Carrier/MyJobs";
import Drivers from "../screens/Carrier/Drivers";
import FindLoads from "../screens/Broker/FindLoads";
import SenderProfile from "../screens/Sender/SenderProfile";
import { TEXT } from "../constants/constant";

const Tab = createBottomTabNavigator();
const T = TEXT.carrier.tabs;
const ICONS = {
  CarrierHome: ["home-outline", "home"],
  FindLoads: ["search-outline", "search"],
  MyJobs: ["briefcase-outline", "briefcase"],
  Drivers: ["people-outline", "people"],
  SenderProfile: ["person-outline", "person"],
};

// Bottom tabs for an approved transport company
const CarrierTabs = ({ route }) => (
  <Tab.Navigator initialRouteName="CarrierHome" tabBar={(props) => <TabBar {...props} icons={ICONS} />} screenOptions={{ headerShown: false }}>
    <Tab.Screen name="CarrierHome" component={CarrierHome} initialParams={route.params} options={{ title: T.home }} />
    <Tab.Screen name="FindLoads" component={FindLoads} initialParams={{ canBook: true }} options={{ title: T.find }} />
    <Tab.Screen name="MyJobs" component={MyJobs} options={{ title: T.jobs }} />
    <Tab.Screen name="Drivers" component={Drivers} options={{ title: T.drivers }} />
    <Tab.Screen name="SenderProfile" component={SenderProfile} options={{ title: T.profile }} />
  </Tab.Navigator>
);

export default CarrierTabs;
