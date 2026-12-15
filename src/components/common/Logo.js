import React from "react";
import { View } from "react-native";
import AppIcon from "./AppIcon";
import { BaseStyle } from "../../constants/Style";
import { widthPercentageToDP as wp } from "../../utils";
import { primaryColor, whiteColor, whiteOpacity2 } from "../../constants/Color";

// Brand tile. light = translucent tile (for coloured backgrounds)
const Logo = ({ size = 16, light }) => (
  <View
    style={[
      BaseStyle.alignJustifyCenter,
      { width: wp(size), height: wp(size), borderRadius: wp(size) / 3.2, backgroundColor: light ? whiteOpacity2 : primaryColor },
    ]}
  >
    <AppIcon family="mci" name="truck-fast" size={wp(size) * 0.56} color={whiteColor} />
  </View>
);

export default Logo;
