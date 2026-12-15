import React, { useCallback, useState } from "react";
import useLive from "../../hooks/useLive";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { AppButton, AppText, EmptyLoads, HeaderBand, JobCard } from "../../components/common";
import { OVERLAP } from "../../components/common/HeaderBand";
import { ROUTES, TEXT } from "../../constants/constant";
import { BaseStyle } from "../../constants/Style";
import { spacings } from "../../constants/Fonts";
import { getMarketLoads } from "../../services/loads";
import { getDrivers, getMyJobs, getMyOpenOffers } from "../../services/offers";
import { money } from "../../services/loads";
import { primaryColor, whiteColor, whiteOpacity7, errorColor, warningColor, borderColor, backgroundColor } from "../../constants/Color";

const T = TEXT.carrier;

const Stat = ({ label, value }) => (
  <View style={[BaseStyle.flex, BaseStyle.alignItemsCenter, { backgroundColor: whiteColor, borderRadius: spacings.large, paddingVertical: spacings.large, marginHorizontal: spacings.xsmall, shadowColor: "#0F172A", shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4 }]}>
    <AppText variant="title" color={primaryColor}>{value}</AppText>
    <AppText variant="caption" muted style={{ marginTop: spacings.xxsmall }}>{label}</AppText>
  </View>
);

const CarrierHome = ({ navigation, route }) => {
  const name = route.params?.name || "";
  const [jobs, setJobs] = useState(null);
  const [drivers, setDrivers] = useState(null);
  const [board, setBoard] = useState(null);
  const [offers, setOffers] = useState(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [a, b, c, d] = await Promise.all([getMyJobs(), getDrivers(), getMarketLoads(), getMyOpenOffers()]);
    if (a.error || b.error || c.error || d.error) setError(a.error || b.error || c.error || d.error);
    else { setError(""); setJobs(a.jobs); setDrivers(b.drivers); setBoard(c.loads); setOffers(d.offers); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  useLive(["bookings", "loads", "profiles", "offers"], load);
  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const active = (jobs || []).filter((j) => j.step < 5);

  return (
    <View style={[BaseStyle.flex, { backgroundColor }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacings.ExtraLarge2x }} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={primaryColor} />}>
        <HeaderBand>
          <AppText variant="title" color={whiteColor}>{TEXT.sender.hello}{name ? `, ${name.split(" ")[0]}` : ""}</AppText>
          <AppText variant="body" color={whiteOpacity7} style={{ marginTop: spacings.small }}>{T.homeSub}</AppText>
        </HeaderBand>
        <View style={{ paddingHorizontal: spacings.large + 1 }}>
          <View style={[BaseStyle.flexDirectionRow, { marginHorizontal: -spacings.xsmall, marginTop: OVERLAP, marginBottom: spacings.ExtraLarge }]}>
            <Stat label={T.statActive} value={jobs ? active.length : "-"} />
            <Stat label={T.statDrivers} value={drivers ? drivers.length : "-"} />
            <Stat label={T.statBoard} value={board ? board.length : "-"} />
          </View>
          <AppButton title={T.findCta} icon="search-outline" onPress={() => navigation.navigate("FindLoads")} />

          {offers && offers.length > 0 ? (
            <View style={{ marginTop: spacings.ExtraLarge2x }}>
              <AppText variant="heading" style={{ marginBottom: spacings.large }}>{T.offersTitle} ({offers.length})</AppText>
              {offers.map((o) => {
                const countered = o.counter_amount != null;
                return (
                  <Pressable key={o.id} onPress={() => navigation.navigate(ROUTES.LOAD_DETAIL, { id: o.loads.id, market: true, canBook: true })} style={[BaseStyle.borderRadius10, BaseStyle.borderWidth1, { backgroundColor: whiteColor, borderColor, padding: spacings.large, marginBottom: spacings.normalx }]}>
                    <AppText variant="caption" muted>{o.loads.id}</AppText>
                    <AppText variant="subheading" numberOfLines={1} style={{ marginTop: spacings.xsmall }}>{o.loads.from_place} → {o.loads.to_place}</AppText>
                    <AppText variant="body" muted style={{ marginTop: spacings.xsmall }}>{T.offerYours(money(o.amount))}</AppText>
                    <AppText variant="label" color={countered ? warningColor : primaryColor} style={{ marginTop: spacings.xsmall }}>{countered ? T.offerCounter(money(o.counter_amount)) : T.offerWaiting}</AppText>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          <View style={[BaseStyle.flexDirectionRow, BaseStyle.alignItemsCenter, BaseStyle.justifyContentSpaceBetween, { marginTop: spacings.ExtraLarge2x, marginBottom: spacings.large }]}>
            <AppText variant="heading">{T.activeJobs}</AppText>
            <AppText variant="label" color={primaryColor} onPress={() => navigation.navigate("MyJobs")}>{T.seeAll}</AppText>
          </View>
          {!jobs && !error ? <ActivityIndicator color={primaryColor} /> : null}
          {error ? <AppText variant="body" color={errorColor}>{error}</AppText> : null}
          {jobs && active.length === 0 ? <EmptyLoads title={T.emptyActive.title} subtitle={T.emptyActive.sub} /> : null}
          {active.slice(0, 5).map((j) => <JobCard key={j.id} job={j} onPress={() => navigation.navigate(ROUTES.LOAD_DETAIL, { id: j.load.id, job: true })} />)}
        </View>
      </ScrollView>
    </View>
  );
};

export default CarrierHome;
