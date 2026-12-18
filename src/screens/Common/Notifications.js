import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import useLive from "../../hooks/useLive";
import { AppIcon, AppText, EmptyLoads, ScreenWrapper } from "../../components/common";
import { ROUTES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { widthPercentageToDP as wp } from "../../utils";
import { getMyProfile } from "../../services/auth";
import { getNotifications, markAllRead, markRead, targetFor, timeAgo } from "../../services/notifications";
import { primaryColor, primarySoftColor, whiteColor, borderColor, errorColor, errorSoftColor, successColor, successSoftColor, warningColor, warningSoftColor } from "../../constants/Color";

const T = TEXT.notif;
const look = (icon, color, soft) => ({ icon, color, soft });
const LOOKS = {
  offer_received: look("pricetag-outline", primaryColor, primarySoftColor),
  offer_countered: look("swap-horizontal-outline", warningColor, warningSoftColor),
  offer_declined: look("close-circle-outline", errorColor, errorSoftColor),
  load_booked: look("checkmark-circle-outline", successColor, successSoftColor),
  new_load: look("cube-outline", primaryColor, primarySoftColor),
  report_resolved: look("flag-outline", successColor, successSoftColor),
  job_step: look("navigate-outline", primaryColor, primarySoftColor),
  driver_assigned: look("person-add-outline", primaryColor, primarySoftColor),
  driver_added: look("people-outline", primaryColor, primarySoftColor),
  account_verified: look("shield-checkmark-outline", successColor, successSoftColor),
  account_rejected: look("shield-outline", errorColor, errorSoftColor),
  account_suspended: look("shield-outline", errorColor, errorSoftColor),
};
const FALLBACK = look("notifications-outline", primaryColor, primarySoftColor);

const Item = ({ n, onPress }) => {
  const l = LOOKS[n.kind] || FALLBACK;
  const unread = !n.read_at;
  return (
    <Pressable onPress={onPress} style={[BaseStyle.flexDirectionRow, { backgroundColor: unread ? primarySoftColor : whiteColor, borderColor, borderWidth: 1, borderRadius: spacings.large, padding: spacings.large, marginBottom: spacings.normalx }]}>
      <View style={[BaseStyle.alignJustifyCenter, { width: wp(11), height: wp(11), borderRadius: wp(5.5), backgroundColor: unread ? whiteColor : l.soft }]}>
        <AppIcon name={l.icon} size={wp(5.5)} color={l.color} />
      </View>
      <View style={[BaseStyle.flex, { marginLeft: spacings.large }]}>
        <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter]}>
          <AppText variant={unread ? "subheading" : "body"} style={BaseStyle.flex} numberOfLines={2}>{n.title}</AppText>
          {unread ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: primaryColor, marginLeft: spacings.normal }} /> : null}
        </View>
        {n.body ? <AppText variant="body" muted style={{ marginTop: spacings.xxsmall }}>{n.body}</AppText> : null}
        <AppText variant="caption" muted style={{ marginTop: spacings.xsmall }}>{timeAgo(n.created_at)}</AppText>
      </View>
    </Pressable>
  );
};

const Notifications = ({ navigation }) => {
  const [items, setItems] = useState(null);
  const [role, setRole] = useState("");
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { getMyProfile().then((r) => setRole(r.profile?.role || "")); }, []);
  const load = useCallback(async () => {
    const res = await getNotifications();
    if (res.error) setError(res.error); else { setError(""); setItems(res.items); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  useLive(["notifications"], load);
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const unread = (items || []).filter((n) => !n.read_at).length;
  const readAll = async () => {
    setItems((list) => (list || []).map((n) => (n.read_at ? n : { ...n, read_at: new Date().toISOString() })));
    await markAllRead();
  };
  const open = async (n) => {
    if (!n.read_at) {
      setItems((list) => (list || []).map((x) => (x.id === n.id ? { ...x, read_at: new Date().toISOString() } : x)));
      markRead(n.id);
    }
    const target = targetFor(n, role);
    if (target) navigation.navigate(ROUTES.LOAD_DETAIL, target);
  };

  return (
    <ScreenWrapper>
      <View style={[BaseStyle.flex, { paddingHorizontal: spacings.large + 1, paddingTop: spacings.large }]}>
        <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { marginBottom: spacings.large }]}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={[BaseStyle.alignJustifyCenter, { width: wp(10), height: wp(10), borderRadius: wp(5), backgroundColor: primarySoftColor }]}>
            <AppIcon name="arrow-back" size={22} color={primaryColor} />
          </Pressable>
          <View style={[BaseStyle.flex, { marginLeft: spacings.large }]}>
            <AppText variant="heading">{T.title}</AppText>
            <AppText variant="caption" muted>{items ? T.unread(unread) : " "}</AppText>
          </View>
          {unread > 0 ? (
            <Pressable onPress={readAll} hitSlop={8}><AppText variant="label" color={primaryColor}>{T.markAll}</AppText></Pressable>
          ) : null}
        </View>
        {items === null && !error ? (
          <View style={[BaseStyle.flex, BaseStyle.alignJustifyCenter]}><ActivityIndicator color={primaryColor} /></View>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={primaryColor} />} contentContainerStyle={{ paddingBottom: spacings.ExtraLarge2x, flexGrow: 1 }}>
            {error ? <AppText variant="body" color={errorColor}>{error}</AppText> : null}
            {items && items.length === 0 ? <EmptyLoads title={T.empty.title} subtitle={T.empty.sub} /> : null}
            {(items || []).map((n) => <Item key={n.id} n={n} onPress={() => open(n)} />)}
          </ScrollView>
        )}
      </View>
    </ScreenWrapper>
  );
};

export default Notifications;
