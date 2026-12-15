import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { TabBar } from "../components/common";
import SenderHome from "../screens/Sender/SenderHome";
import PostLoad from "../screens/Sender/PostLoad";
import MyLoads from "../screens/Sender/MyLoads";
import SenderProfile from "../screens/Sender/SenderProfile";
import { TEXT } from "../constants/constant";

const Tab = createBottomTabNavigator();
const T = TEXT.sender.tabs;
const ICONS = { SenderHome: ["home-outline", "home"], MyLoads: ["cube-outline", "cube"], PostLoad: ["add-circle-outline", "add"], SenderProfile: ["person-outline", "person"] };

// Bottom tabs for an approved Sender. The route params (name, role) arrive on the first tab.
const SenderTabs = ({ route }) => (
  <Tab.Navigator
    initialRouteName="SenderHome"
    tabBar={(props) => <TabBar {...props} icons={ICONS} />}
    screenOptions={{ headerShown: false }}
  >
    <Tab.Screen name="SenderHome" component={SenderHome} initialParams={route.params} options={{ title: T.home }} />
    <Tab.Screen name="MyLoads" component={MyLoads} options={{ title: T.loads }} />
    <Tab.Screen name="PostLoad" component={PostLoad} options={{ title: T.post }} />
    <Tab.Screen name="SenderProfile" component={SenderProfile} options={{ title: T.profile }} />
  </Tab.Navigator>
);

export default SenderTabs;
