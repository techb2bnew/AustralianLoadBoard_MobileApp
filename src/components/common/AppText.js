import React from "react";
import { Text } from "react-native";
import { style as fonts } from "../../constants/Fonts";
import { inkColor, grayColor } from "../../constants/Color";

// Text variants built only from the shared font size / weight styles
const VARIANTS = {
  title: [fonts.fontSizeLarge2x, fonts.fontWeightBold],
  heading: [fonts.fontSizeLargeX, fonts.fontWeightMedium1x],
  subheading: [fonts.fontSizeMedium, fonts.fontWeightMedium],
  body: [fonts.fontSizeNormal1x, fonts.fontWeightThin1x],
  label: [fonts.fontSizeSmall2x, fonts.fontWeightMedium],
  caption: [fonts.fontSizeSmall1x, fonts.fontWeightThin1x],
};

const AppText = ({ variant = "body", color, muted, style, children, ...rest }) => (
  <Text
    {...rest}
    style={[VARIANTS[variant], { color: color || (muted ? grayColor : inkColor) }, style]}
  >
    {children}
  </Text>
);

export default AppText;
