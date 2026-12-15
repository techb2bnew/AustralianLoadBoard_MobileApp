import React from "react";
import { StatusBar, View } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { widthPercentageToDP as wp } from "../../utils";
import { primaryColor, whiteOpacity1 } from "../../constants/Color";

// Teal curved band at the top of a screen (same look as the login header). Children sit inside it.
// `extra` adds room at the bottom so cards below can overlap the band.
const HeaderBand = ({ children, extra = 0 }) => {
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  return (
    <View
      style={[
        BaseStyle.overflowHidden,
        { backgroundColor: primaryColor, paddingTop: insets.top + spacings.large, paddingBottom: spacings.ExtraLarge + extra, paddingHorizontal: spacings.ExtraLarge, borderBottomLeftRadius: spacings.ExtraLarge2x, borderBottomRightRadius: spacings.ExtraLarge2x },
      ]}
    >
      {focused ? <StatusBar barStyle="light-content" backgroundColor={primaryColor} /> : null}
      <View style={[BaseStyle.positionAbsolute, { width: wp(52), height: wp(52), borderRadius: wp(26), backgroundColor: whiteOpacity1, top: -wp(20), right: -wp(14) }]} />
      <View style={[BaseStyle.positionAbsolute, { width: wp(30), height: wp(30), borderRadius: wp(15), backgroundColor: whiteOpacity1, bottom: -wp(12), left: -wp(8) }]} />
      {children}
    </View>
  );
};

export default HeaderBand;
