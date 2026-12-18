import React, { useEffect, useState } from "react";
import { View } from "react-native";
import AppText from "./AppText";
import AppIcon from "./AppIcon";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { TEXT } from "../../constants/constant";
import { getReportsForLoad } from "../../services/reports";
import { timeAgo } from "../../services/notifications";
import { whiteColor, borderColor, primaryColor, successColor, successSoftColor, warningColor, warningSoftColor, errorColor } from "../../constants/Color";

const T = TEXT.sender.myReports;

// My report(s) on this load and the reply from our team. Shown only when I arrive from My reports or a notification.
const ReportCard = ({ loadId }) => {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    getReportsForLoad(loadId).then((r) => { if (r.error) setError(r.error); else setItems(r.reports); });
  }, [loadId]);
  if (error) return <AppText variant="caption" color={errorColor} style={{ marginTop: spacings.large }}>{error}</AppText>;
  if (!items || items.length === 0) return null;
  return (
    <View style={{ marginTop: spacings.large }}>
      {items.map((r) => {
        const done = r.status === "resolved";
        return (
          <View key={r.id} style={{ backgroundColor: whiteColor, borderColor: done ? successColor : warningColor, borderWidth: 1, borderRadius: spacings.large, padding: spacings.large, marginBottom: spacings.normalx }}>
            <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter]}>
              <AppIcon name="flag-outline" size={18} color={primaryColor} />
              <AppText variant="subheading" style={[BaseStyle.flex, { marginLeft: spacings.small }]}>{T.yourReport}</AppText>
              <View style={{ backgroundColor: done ? successSoftColor : warningSoftColor, paddingHorizontal: spacings.normalx, paddingVertical: spacings.xsmall, borderRadius: spacings.ExtraLarge }}>
                <AppText variant="caption" color={done ? successColor : warningColor}>{done ? T.resolved : T.open}</AppText>
              </View>
            </View>
            <AppText variant="caption" muted style={{ marginTop: spacings.normal }}>{T.youWrote} \u00b7 {timeAgo(r.created_at)}</AppText>
            <AppText variant="body" style={{ marginTop: spacings.xxsmall }}>{r.reason}</AppText>
            <View style={{ backgroundColor: done ? successSoftColor : warningSoftColor, borderRadius: spacings.normalx, padding: spacings.normalx, marginTop: spacings.normal }}>
              <AppText variant="caption" color={done ? successColor : warningColor}>{T.response}{done && r.resolved_at ? ` \u00b7 ${timeAgo(r.resolved_at)}` : ""}</AppText>
              <AppText variant="body" style={{ marginTop: spacings.xxsmall }}>{done ? (r.resolve_note || T.noReply) : T.waiting}</AppText>
            </View>
          </View>
        );
      })}
    </View>
  );
};

export default ReportCard;
