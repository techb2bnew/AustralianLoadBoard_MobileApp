import React from "react";
import { View } from "react-native";
import AppText from "./AppText";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { primaryColor, borderColor, mediumGrayColor } from "../../constants/Color";

// steps: labels, current: 0-based index
const StepBar = ({ steps, current }) => (
  <View style={[BaseStyle.flexDirectionRow, { marginBottom: spacings.ExtraLarge }]}>
    {steps.map((label, i) => (
      <View key={label} style={[BaseStyle.flex, { marginRight: i < steps.length - 1 ? spacings.normal : 0 }]}>
        <View style={{ height: 4, borderRadius: 2, backgroundColor: i <= current ? primaryColor : borderColor }} />
        <AppText variant="caption" color={i <= current ? primaryColor : mediumGrayColor} style={{ marginTop: spacings.small }}>{`${i + 1}. ${label}`}</AppText>
      </View>
    ))}
  </View>
);

export default StepBar;
