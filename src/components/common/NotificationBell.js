import React from "react";
import { Pressable, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import AppText from "./AppText";
import AppIcon from "./AppIcon";
import useUnread from "../../hooks/useUnread";
import { ROUTES } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { widthPercentageToDP as wp } from "../../utils";
import { whiteColor, whiteOpacity2, errorColor } from "../../constants/Color";

// Bell with the number of unread notifications. Opens the Notifications screen.
const NotificationBell = () => {
  const navigation = useNavigation();
  const count = useUnread();
  return (
    <Pressable onPress={() => navigation.navigate(ROUTES.NOTIFICATIONS)} hitSlop={8} style={[BaseStyle.alignJustifyCenter, { width: wp(11), height: wp(11), borderRadius: wp(5.5), backgroundColor: whiteOpacity2 }]}>
      <AppIcon name="notifications-outline" size={wp(5.5)} color={whiteColor} />
      {count > 0 ? (
        <View style={[BaseStyle.positionAbsolute, BaseStyle.alignJustifyCenter, { top: -4, right: -4, minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, backgroundColor: errorColor, borderWidth: 2, borderColor: whiteColor }]}>
          <AppText variant="caption" color={whiteColor} style={{ fontSize: 10, lineHeight: 12 }}>{count > 99 ? "99+" : count}</AppText>
        </View>
      ) : null}
    </Pressable>
  );
};

export default NotificationBell;
