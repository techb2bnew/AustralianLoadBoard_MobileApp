import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { TabBar } from "../components/common";
import BrokerHome from "../screens/Broker/BrokerHome";
import FindLoads from "../screens/Broker/FindLoads";
import MyJobs from "../screens/Carrier/MyJobs";
import MyLoads from "../screens/Sender/MyLoads";
import SenderProfile from "../screens/Sender/SenderProfile";
import { TEXT } from "../constants/constant";

const Tab = createBottomTabNavigator();
const T = TEXT.broker.tabs;
const ICONS = {
  BrokerHome: ["home-outline", "home"],
  FindLoads: ["search-outline", "search"],
  MyLoads: ["cube-outline", "cube"],
  MyJobs: ["briefcase-outline", "briefcase"],
  SenderProfile: ["person-outline", "person"],
};

// Bottom tabs for an approved Broker. A broker posts loads like a sender and can also browse the board.
const BrokerTabs = ({ route }) => (
  <Tab.Navigator initialRouteName="BrokerHome" tabBar={(props) => <TabBar {...props} icons={ICONS} />} screenOptions={{ headerShown: false }}>
    <Tab.Screen name="BrokerHome" component={BrokerHome} initialParams={route.params} options={{ title: T.home }} />
    <Tab.Screen name="FindLoads" component={FindLoads} initialParams={{ canBook: true, broker: true }} options={{ title: T.find }} />
    <Tab.Screen name="MyLoads" component={MyLoads} options={{ title: T.loads }} />
    <Tab.Screen name="MyJobs" component={MyJobs} initialParams={{ broker: true }} options={{ title: T.jobs }} />
    <Tab.Screen name="SenderProfile" component={SenderProfile} options={{ title: T.profile }} />
  </Tab.Navigator>
);

export default BrokerTabs;
