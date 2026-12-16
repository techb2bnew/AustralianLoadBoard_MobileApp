import React from "react";
import { Pressable, View } from "react-native";
import AppText from "./AppText";
import AppIcon from "./AppIcon";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { money, prettyDate } from "../../services/loads";
import { JOB_STEPS, TEXT } from "../../constants/constant";
import { whiteColor, borderColor, primaryColor, primarySoftColor, successColor, successSoftColor, warningColor, warningSoftColor } from "../../constants/Color";

// One job of a transport company: route, agreed price, current step and who drives
const JobCard = ({ job, onPress, broker, driver }) => {
  const done = job.step >= 5;
  const ok = broker ? !!job.child : driver ? true : !!job.driverName;
  const label = driver ? TEXT.driver.pickup(prettyDate(job.load.pickup_date)) : broker ? (job.child ? `${TEXT.broker.withCarriers} · ${job.child.id}` : TEXT.broker.notPassed) : (job.driverName || TEXT.carrier.noDriver);
  return (
    <Pressable onPress={onPress} style={[BaseStyle.borderRadius10, BaseStyle.borderWidth1, { backgroundColor: whiteColor, borderColor, padding: spacings.large, marginBottom: spacings.normalx }]}>
      <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, BaseStyle.justifyContentSpaceBetween]}>
        <AppText variant="caption" muted>{job.id} · {job.load.id}</AppText>
        <View style={{ backgroundColor: done ? successSoftColor : primarySoftColor, borderRadius: spacings.ExtraLarge, paddingHorizontal: spacings.normalx, paddingVertical: spacings.xsmall }}>
          <AppText variant="caption" color={done ? successColor : primaryColor}>{JOB_STEPS[job.step]}</AppText>
        </View>
      </View>
      <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { marginTop: spacings.normal }]}>
        <AppText variant="subheading" style={BaseStyle.flex} numberOfLines={1}>{job.load.from_place}</AppText>
        <AppIcon name="arrow-forward" size={18} color={primaryColor} style={{ marginHorizontal: spacings.normal }} />
        <AppText variant="subheading" style={[BaseStyle.flex, { textAlign: "right" }]} numberOfLines={1}>{job.load.to_place}</AppText>
      </View>
      <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, BaseStyle.justifyContentSpaceBetween, { marginTop: spacings.normal }]}>
        <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter]}>
          <AppIcon name={broker ? "send-outline" : driver ? "calendar-outline" : "person-outline"} size={16} color={ok ? primaryColor : warningColor} />
          <AppText variant="caption" color={ok ? undefined : warningColor} muted={ok} style={{ marginLeft: spacings.xsmall }}>{label}</AppText>
        </View>
        {driver ? null : <AppText variant="label" color={primaryColor}>{money(job.agreed_rate ?? job.load.rate)}</AppText>}
      </View>
    </Pressable>
  );
};

export default JobCard;
