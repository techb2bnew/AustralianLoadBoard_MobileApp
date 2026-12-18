import React from "react";
import { Pressable, View } from "react-native";
import AppText from "./AppText";
import AppIcon from "./AppIcon";
import StatusPill from "./StatusPill";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { money, prettyDate } from "../../services/loads";
import { JOB_STEPS } from "../../constants/constant";
import { whiteColor, borderColor, primaryColor } from "../../constants/Color";

// One load in a list: route, category, pickup date, price and status
const LoadCard = ({ load, onPress, pill }) => (
  <Pressable
    onPress={onPress}
    style={[BaseStyle.borderRadius10, BaseStyle.borderWidth1, { backgroundColor: whiteColor, borderColor, padding: spacings.large, marginBottom: spacings.normalx }]}
  >
    <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, BaseStyle.justifyContentSpaceBetween]}>
      <AppText variant="caption" muted>{load.id}</AppText>
      <StatusPill status={load.status} label={pill} />
    </View>
    <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { marginTop: spacings.normal }]}>
      <AppText variant="subheading" style={BaseStyle.flex} numberOfLines={1}>{load.from_place}</AppText>
      <AppIcon name="arrow-forward" size={18} color={primaryColor} style={{ marginHorizontal: spacings.normal }} />
      <AppText variant="subheading" style={[BaseStyle.flex, { textAlign: "right" }]} numberOfLines={1}>{load.to_place}</AppText>
    </View>
    <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, BaseStyle.justifyContentSpaceBetween, { marginTop: spacings.normal }]}>
      <AppText variant="caption" muted>{load.category}{load.category ? " · " : ""}{prettyDate(load.pickup_date)}</AppText>
      <AppText variant="label" color={primaryColor}>{money(load.rate)} {load.rate_type}</AppText>
    </View>
    {load.booking ? (
      <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { marginTop: spacings.normal, paddingTop: spacings.normal, borderTopWidth: 1, borderColor }]}>
        <AppIcon name="navigate-circle-outline" size={18} color={primaryColor} />
        <AppText variant="caption" color={primaryColor} style={{ marginLeft: spacings.small }} numberOfLines={1}>
          {load.booking.carrier ? `${load.booking.carrier} · ` : ""}{JOB_STEPS[load.booking.step]}
        </AppText>
      </View>
    ) : null}
  </Pressable>
);

export default LoadCard;
