import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import useLive from "../../hooks/useLive";
import { AppIcon, AppText, EmptyLoads, ScreenWrapper } from "../../components/common";
import { ROUTES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { widthPercentageToDP as wp } from "../../utils";
import { getMyReports } from "../../services/reports";
import { getMyProfile } from "../../services/auth";
import { timeAgo } from "../../services/notifications";
import { primaryColor, primarySoftColor, whiteColor, borderColor, errorColor, successColor, successSoftColor, warningColor, warningSoftColor } from "../../constants/Color";

const T = TEXT.sender.myReports;

const Item = ({ r, onPress }) => {
  const done = r.status === "resolved";
  const route = r.loads ? `${r.loads.from_place} \u2192 ${r.loads.to_place}` : T.noLoad;
  return (
    <Pressable onPress={onPress} disabled={!r.load_id} style={{ backgroundColor: whiteColor, borderColor, borderWidth: 1, borderRadius: spacings.large, padding: spacings.large, marginBottom: spacings.normalx }}>
      <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, BaseStyle.justifyContentSpaceBetween]}>
        <AppText variant="caption" muted>{r.load_id || r.id}</AppText>
        <View style={{ backgroundColor: done ? successSoftColor : warningSoftColor, paddingHorizontal: spacings.normalx, paddingVertical: spacings.xsmall, borderRadius: spacings.ExtraLarge }}>
          <AppText variant="caption" color={done ? successColor : warningColor}>{done ? T.resolved : T.open}</AppText>
        </View>
      </View>
      <AppText variant="subheading" numberOfLines={1} style={{ marginTop: spacings.normal }}>{route}</AppText>
      <AppText variant="body" muted numberOfLines={3} style={{ marginTop: spacings.xsmall }}>{r.reason}</AppText>
      {done ? (
        <View style={{ backgroundColor: successSoftColor, borderRadius: spacings.normalx, padding: spacings.normal, marginTop: spacings.normal }}>
          <AppText variant="caption" color={successColor}>{T.response}</AppText>
          <AppText variant="body" numberOfLines={2} style={{ marginTop: spacings.xxsmall }}>{r.resolve_note || T.noReply}</AppText>
        </View>
      ) : null}
      <AppText variant="caption" muted style={{ marginTop: spacings.small }}>
        {T.sent} {timeAgo(r.created_at)}{done && r.resolved_at ? ` \u00b7 ${T.resolvedOn} ${timeAgo(r.resolved_at)}` : ""}
      </AppText>
    </Pressable>
  );
};

const MyReports = ({ navigation }) => {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [role, setRole] = useState("");
  useEffect(() => { getMyProfile().then((x) => setRole(x.profile?.role || "")); }, []);

  const load = useCallback(async () => {
    const res = await getMyReports();
    if (res.error) setError(res.error); else { setError(""); setItems(res.reports); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  useLive(["reports"], load);
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  return (
    <ScreenWrapper>
      <View style={[BaseStyle.flex, { paddingHorizontal: spacings.large + 1, paddingTop: spacings.large }]}>
        <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { marginBottom: spacings.large }]}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={[BaseStyle.alignJustifyCenter, { width: wp(10), height: wp(10), borderRadius: wp(5), backgroundColor: primarySoftColor }]}>
            <AppIcon name="arrow-back" size={22} color={primaryColor} />
          </Pressable>
          <View style={[BaseStyle.flex, { marginLeft: spacings.large }]}>
            <AppText variant="heading">{T.title}</AppText>
            <AppText variant="caption" muted>{items ? T.count(items.length) : " "}</AppText>
          </View>
        </View>
        {items === null && !error ? (
          <View style={[BaseStyle.flex, BaseStyle.alignJustifyCenter]}><ActivityIndicator color={primaryColor} /></View>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={primaryColor} />} contentContainerStyle={{ paddingBottom: spacings.ExtraLarge2x }}>
            {error ? <AppText variant="body" color={errorColor}>{error}</AppText> : null}
            {items && items.length === 0 ? <EmptyLoads title={T.empty.title} subtitle={T.empty.sub} /> : null}
            {(items || []).map((r) => <Item key={r.id} r={r} onPress={() => navigation.navigate(ROUTES.LOAD_DETAIL, role === "driver" ? { id: r.load_id, job: true, driver: true, showReport: true } : role === "carrier" ? { id: r.load_id, job: true, showReport: true } : { id: r.load_id, showReport: true })} />)}
          </ScrollView>
        )}
      </View>
    </ScreenWrapper>
  );
};

export default MyReports;
