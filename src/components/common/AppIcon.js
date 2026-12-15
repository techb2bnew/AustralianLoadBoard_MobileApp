import React from "react";
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { grayColor } from "../../constants/Color";

// family: "ion" (default) | "mci"
const AppIcon = ({ name, size = 20, color = grayColor, family = "ion", style }) => {
  const Icon = family === "mci" ? MaterialCommunityIcons : Ionicons;
  return <Icon name={name} size={size} color={color} style={style} />;
};

export default AppIcon;
