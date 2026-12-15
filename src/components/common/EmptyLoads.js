import React from "react";
import { View } from "react-native";
import AppText from "./AppText";
import AppIcon from "./AppIcon";
import AppButton from "./AppButton";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { widthPercentageToDP as wp } from "../../utils";
import { primaryColor, primarySoftColor, whiteColor } from "../../constants/Color";

// Empty list placeholder: soft layered circles with a truck, a title, a line of help and (optional) a Post a load button.
const EmptyLoads = ({ title, subtitle, buttonText, onPress }) => (
  <View style={[BaseStyle.alignItemsCenter, { paddingVertical: spacings.ExtraLarge2x, paddingHorizontal: spacings.large }]}>
    <View style={[BaseStyle.alignJustifyCenter, { width: wp(46), height: wp(46), borderRadius: wp(23), backgroundColor: primarySoftColor }]}>
      <View style={[BaseStyle.alignJustifyCenter, { width: wp(32), height: wp(32), borderRadius: wp(16), backgroundColor: whiteColor, shadowColor: primaryColor, shadowOpacity: 0.18, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 6 }]}>
        <AppIcon family="mci" name="truck-fast-outline" size={wp(16)} color={primaryColor} />
      </View>
    </View>
    <AppText variant="heading" style={[BaseStyle.textAlign, { marginTop: spacings.ExtraLarge }]}>{title}</AppText>
    <AppText variant="body" muted style={[BaseStyle.textAlign, { marginTop: spacings.small }]}>{subtitle}</AppText>
    {buttonText ? <AppButton title={buttonText} icon="add-circle-outline" onPress={onPress} style={{ marginTop: spacings.ExtraLarge }} /> : null}
  </View>
);

export default EmptyLoads;
