import React from "react";
import { ActivityIndicator, Pressable } from "react-native";
import AppText from "./AppText";
import AppIcon from "./AppIcon";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { heightPercentageToDP as hp } from "../../utils";
import {
  primaryColor, primaryDarkColor, whiteColor, mediumGrayColor, borderColor,
} from "../../constants/Color";

// variant: primary | outline | ghost
const AppButton = ({ title, onPress, variant = "primary", icon, loading, disabled, style }) => {
  const inactive = disabled || loading;
  const filled = variant === "primary";
  const textColor = filled ? whiteColor : primaryColor;
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }) => [
        BaseStyle.flexDirectionRow,
        BaseStyle.alignJustifyCenter,
        BaseStyle.borderRadius10,
        BaseStyle.width100Percent,
        {
          height: hp(5),
          paddingHorizontal: spacings.xLarge,
          backgroundColor: filled ? (pressed ? primaryDarkColor : primaryColor) : "transparent",
          borderWidth: variant === "outline" ? 1.5 : 0,
          borderColor: variant === "outline" ? primaryColor : borderColor,
          opacity: inactive ? 0.55 : 1,
        },
        inactive && filled && { backgroundColor: mediumGrayColor },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          {icon ? <AppIcon name={icon} color={textColor} size={20} style={{ marginRight: spacings.normal }} /> : null}
          <AppText variant="subheading" color={textColor}>{title}</AppText>
        </>
      )}
    </Pressable>
  );
};

export default AppButton;
