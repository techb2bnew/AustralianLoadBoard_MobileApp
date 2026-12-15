import React from "react";
import { View } from "react-native";
import AppText from "./AppText";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { LOAD_STATUS } from "../../constants/constant";
import { successColor, successSoftColor, primaryColor, primarySoftColor, grayColor, lightGrayColor, errorColor, errorSoftColor } from "../../constants/Color";

const TONES = {
  success: [successSoftColor, successColor],
  primary: [primarySoftColor, primaryColor],
  muted: [lightGrayColor, grayColor],
  error: [errorSoftColor, errorColor],
};

// Small coloured label for a load status (open, booked, closed, removed)
const StatusPill = ({ status }) => {
  const info = LOAD_STATUS[status] || LOAD_STATUS.closed;
  const [bg, fg] = TONES[info.tone];
  return (
    <View style={[BaseStyle.alignSelfStart, { backgroundColor: bg, paddingHorizontal: spacings.normalx, paddingVertical: spacings.xsmall, borderRadius: spacings.ExtraLarge }]}>
      <AppText variant="caption" color={fg}>{info.label}</AppText>
    </View>
  );
};

export default StatusPill;
