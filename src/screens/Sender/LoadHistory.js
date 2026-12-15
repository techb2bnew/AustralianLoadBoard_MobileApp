import React, { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import useLive from "../../hooks/useLive";
import { AppIcon, AppText, ScreenWrapper } from "../../components/common";
import { TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { widthPercentageToDP as wp } from "../../utils";
import { getLoadHistory } from "../../services/history";
import { money, prettyDate } from "../../services/loads";
import { primaryColor, primarySoftColor, whiteColor, borderColor, errorColor, errorSoftColor, successColor, successSoftColor, warningColor, warningSoftColor } from "../../constants/Color";

const T = TEXT.history;
const GOOD = { icon: "checkmark-circle", color: successColor, soft: successSoftColor };
const BAD = { icon: "close-circle", color: errorColor, soft: errorSoftColor };
const WARN = { icon: "swap-horizontal", color: warningColor, soft: warningSoftColor };
const INFO = (icon) => ({ icon, color: primaryColor, soft: primarySoftColor });

const stamp = (iso) => {
  const d = new Date(iso);
  const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return `${prettyDate(key)} · ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

// One line of the history: what happened, who did it, the price, and the message that came with it
const describe = (e, n) => {
  const who = e.actor_name ? T.by(e.actor_name, T.roles[e.actor_role]) : "";
  const company = e.data?.company;
  switch (e.kind) {
    case "posted": return { ...INFO("add-circle-outline"), title: T.posted, who };
    case "passed_on": return { ...INFO("share-outline"), title: T.passedOn, who };
    case "offer": return { ...INFO("pricetag-outline"), title: T.offer, who: company || who };
    case "counter": return e.data?.by === "company"
      ? { ...WARN, title: T.counterCompany(n), who: company || who }
      : { ...WARN, title: T.counterSender(n), who };
    case "accepted": return { ...GOOD, title: T.accepted, who };
    case "declined": return { ...BAD, title: e.data?.auto ? T.declinedAuto : T.declined, who: e.data?.auto ? company : who || company };
    case "withdrawn": return { ...BAD, title: T.withdrawn, who: company || who };
    case "booked": return { ...GOOD, icon: "checkmark-done-circle", title: T.booked, who: company || who };
    case "driver": return { ...INFO("person-circle-outline"), title: T.driver, who: e.data?.driver };
    case "step": return { ...INFO("navigate-circle-outline"), title: e.data?.label || "", who };
    case "removed": return { ...BAD, icon: "trash", title: T.removed, who };
    default: return { ...INFO("ellipse-outline"), title: e.kind, who };
  }
};

const Row = ({ e, n, last }) => {
  const d = describe(e, n);
  return (
    <View style={[BaseStyle.flexDirectionRow]}>
      <View style={BaseStyle.alignItemsCenter}>
        <View style={[BaseStyle.alignJustifyCenter, { width: wp(10), height: wp(10), borderRadius: wp(5), backgroundColor: d.soft }]}>
          <AppIcon name={d.icon} size={wp(5.5)} color={d.color} />
        </View>
        {last ? null : <View style={{ width: 2, flex: 1, backgroundColor: borderColor, marginVertical: spacings.xsmall }} />}
      </View>
      <View style={[BaseStyle.flex, { marginLeft: spacings.large, paddingBottom: last ? 0 : spacings.ExtraLarge }]}>
        <AppText variant="subheading">{d.title}{e.amount != null ? ` · ${money(e.amount)}` : ""}</AppText>
        {d.who ? <AppText variant="body" muted style={{ marginTop: spacings.xxsmall }}>{d.who}</AppText> : null}
        {e.message ? <AppText variant="body" style={{ marginTop: spacings.xsmall }}>“{e.message}”</AppText> : null}
        <AppText variant="caption" muted style={{ marginTop: spacings.xsmall }}>{stamp(e.at)}</AppText>
      </View>
    </View>
  );
};

const LoadHistory = ({ navigation, route }) => {
  const { loadId } = route.params;
  const [events, setEvents] = useState(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const res = await getLoadHistory(loadId);
    if (res.error) setError(res.error); else { setError(""); setEvents(res.events); }
  }, [loadId]);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  useLive(["load_events"], load);

  const offers = (events || []).filter((e) => e.kind === "offer").length;
  const counters = (events || []).filter((e) => e.kind === "counter").length;

  return (
    <ScreenWrapper>
      <View style={[BaseStyle.flex, { paddingHorizontal: spacings.large + 1, paddingTop: spacings.large }]}>
      <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, { marginBottom: spacings.large }]}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} style={[BaseStyle.alignJustifyCenter, { width: wp(10), height: wp(10), borderRadius: wp(5), backgroundColor: primarySoftColor }]}>
          <AppIcon name="arrow-back" size={22} color={primaryColor} />
        </Pressable>
        <View style={{ marginLeft: spacings.large }}>
          <AppText variant="heading">{T.title}</AppText>
          <AppText variant="caption" muted>{loadId}{events && offers + counters > 0 ? ` · ${T.summary(offers, counters)}` : ""}</AppText>
        </View>
      </View>
      {events === null && !error ? (
        <View style={[BaseStyle.flex, BaseStyle.alignJustifyCenter]}><ActivityIndicator color={primaryColor} /></View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} tintColor={primaryColor} />} contentContainerStyle={{ paddingBottom: spacings.ExtraLarge2x }}>
          {error ? <AppText variant="body" color={errorColor}>{error}</AppText> : null}
          {events && events.length === 0 ? <AppText variant="body" muted>{T.empty}</AppText> : null}
          {events ? (
            <View style={{ backgroundColor: whiteColor, borderRadius: spacings.large, padding: spacings.large }}>
              {events.map((e, i) => <Row key={e.id} e={e} n={events.slice(0, i + 1).filter((x) => x.kind === "counter").length} last={i === events.length - 1} />)}
            </View>
          ) : null}
        </ScrollView>
      )}
      </View>
    </ScreenWrapper>
  );
};

export default LoadHistory;
