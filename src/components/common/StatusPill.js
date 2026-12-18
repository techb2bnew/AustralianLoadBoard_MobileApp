import React from "react";
import { View } from "react-native";
import AppText from "./AppText";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { JOB_STEPS, LOAD_STATUS } from "../../constants/constant";
import { successColor, successSoftColor, primaryColor, primarySoftColor, grayColor, lightGrayColor, errorColor, errorSoftColor } from "../../constants/Color";

const TONES = {
  success: [successSoftColor, successColor],
  primary: [primarySoftColor, primaryColor],
  muted: [lightGrayColor, grayColor],
  error: [errorSoftColor, errorColor],
};

// Small coloured label for a load status (open, booked, closed, removed).
// Once the load is booked and a job step is given, it shows that step instead (Dispatched, In transit...).
const StatusPill = ({ status, step, label, tone }) => {
  const info = label ? { label, tone: tone || "primary" } : status === "booked" && JOB_STEPS[step] ? { label: JOB_STEPS[step], tone: step >= 4 ? "success" : "primary" } : LOAD_STATUS[status] || LOAD_STATUS.closed;
  const [bg, fg] = TONES[info.tone];
  return (
    <View style={[BaseStyle.alignSelfStart, { backgroundColor: bg, paddingHorizontal: spacings.normalx, paddingVertical: spacings.xsmall, borderRadius: spacings.ExtraLarge }]}>
      <AppText variant="caption" color={fg}>{info.label}</AppText>
    </View>
  );
};

export default StatusPill;
